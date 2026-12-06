package com.example.bank_service;

import com.example.bank_service.scheduler.PeriodicalPaymentRunner;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

@SpringBootTest
@AutoConfigureMockMvc
class BankFlowTests {

    private static final AtomicInteger SEQ = new AtomicInteger(100);

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;
    @Autowired
    PeriodicalPaymentRunner runner;

    record Res(int status, String body) {

        <T> T read(String path) {
            return JsonPath.read(body, path);
        }
    }

    record Customer(String token, String account) {
    }

    Res call(HttpMethod method, String url, String token, Object body) throws Exception {
        var req = request(method, url).contentType(MediaType.APPLICATION_JSON);
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.content(json.writeValueAsString(body));
        MvcResult r = mvc.perform(req).andReturn();
        return new Res(r.getResponse().getStatus(), r.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8));
    }

    String login(String username, String password) throws Exception {
        Res r = call(HttpMethod.POST, "/api/auth/login", null, Map.of("username", username, "password", password));
        assertThat(r.status()).as(r.body()).isEqualTo(200);
        return r.read("$.data.token");
    }

    String admin() throws Exception {
        return login("admin", "Admin@123");
    }

    Customer newCustomer() throws Exception {
        int n = SEQ.incrementAndGet();
        String username = "user" + n;
        Res r = call(HttpMethod.POST, "/api/auth/register", null, Map.of(
                "username", username, "password", "123456", "lastName", "Nguyễn Văn", "firstName", "Khách " + n,
                "email", username + "@test.vn", "phoneNumber", String.format("09%08d", n)));
        assertThat(r.status()).as(r.body()).isEqualTo(201);
        return new Customer(login(username, "123456"), r.read("$.data.accountNumber"));
    }

    void deposit(String account, long amount) throws Exception {
        Res r = call(HttpMethod.POST, "/api/accounts/deposit", admin(), Map.of("accountNumber", account, "amount", amount));
        assertThat(r.status()).as(r.body()).isEqualTo(200);
    }

    BigDecimal balance(Customer c) throws Exception {
        Res r = call(HttpMethod.GET, "/api/accounts/" + c.account(), c.token(), null);
        return new BigDecimal(r.read("$.data.balance").toString());
    }

    Res transfer(Customer by, String from, String to, long amount) throws Exception {
        return call(HttpMethod.POST, "/api/transactions/transfer", by.token(),
                Map.of("fromAccountNumber", from, "toAccountNumber", to, "amount", amount));
    }

    @Test
    void khongChuyenDuocTienTuTaiKhoanNguoiKhac() throws Exception {
        Customer a = newCustomer(), b = newCustomer();
        deposit(a.account(), 1_000_000);

        Res r = transfer(b, a.account(), b.account(), 10_000);
        assertThat(r.status()).isEqualTo(403);
        assertThat(balance(a)).isEqualByComparingTo("1000000");

        Res old = call(HttpMethod.POST, "/api/accounts/transfer?from=" + a.account() + "&to=" + b.account() + "&amount=10000", b.token(), null);
        assertThat(old.status()).isEqualTo(403);
    }

    @Test
    void khachHangKhongGoiDuocApiCuaAdmin() throws Exception {
        Customer b = newCustomer();
        assertThat(call(HttpMethod.POST, "/api/accounts/deposit", b.token(), Map.of("accountNumber", b.account(), "amount", 1_000_000_000)).status()).isEqualTo(403);
        assertThat(call(HttpMethod.GET, "/api/customers/all", b.token(), null).status()).isEqualTo(403);
        assertThat(call(HttpMethod.PUT, "/api/accounts/" + b.account() + "/status", b.token(), Map.of("status", "BLOCKED", "reason", "x")).status()).isEqualTo(403);
        assertThat(call(HttpMethod.POST, "/api/reports/generate", b.token(), Map.of()).status()).isEqualTo(403);
        assertThat(balance(b)).isEqualByComparingTo("0");
    }

    @Test
    void duLieuSaiTraVe400KemLoiTungTruong() throws Exception {
        Customer a = newCustomer(), b = newCustomer();
        Res small = transfer(a, a.account(), b.account(), 5);
        assertThat(small.status()).isEqualTo(400);
        assertThat((String) small.read("$.data.amount")).contains("1.000");

        Res negative = call(HttpMethod.POST, "/api/accounts/deposit", admin(), Map.of("accountNumber", a.account(), "amount", -5000));
        assertThat(negative.status()).isEqualTo(400);

        Res self = transfer(a, a.account(), a.account(), 10_000);
        assertThat(self.status()).isEqualTo(400);
    }

    @Test
    void hanMucNgayDuocApDung() throws Exception {
        Customer a = newCustomer(), b = newCustomer();
        deposit(a.account(), 1_000_000);
        Res limit = call(HttpMethod.PUT, "/api/accounts/" + a.account() + "/limit", admin(), Map.of("dailyLimit", 100_000));
        assertThat(limit.status()).isEqualTo(200);

        assertThat(transfer(a, a.account(), b.account(), 60_000).status()).isEqualTo(200);
        Res over = transfer(a, a.account(), b.account(), 50_000);
        assertThat(over.status()).isEqualTo(400);
        assertThat((String) over.read("$.resultDesc")).contains("hạn mức");
        assertThat(balance(a)).isEqualByComparingTo("940000");
    }

    @Test
    void taiKhoanBiKhoaKhongChuyenDuocVaCoGhiVet() throws Exception {
        Customer a = newCustomer(), b = newCustomer();
        deposit(a.account(), 500_000);
        Res block = call(HttpMethod.PUT, "/api/accounts/" + a.account() + "/status", admin(),
                Map.of("status", "BLOCKED", "reason", "Nghi ngờ gian lận"));
        assertThat(block.status()).isEqualTo(200);

        assertThat(transfer(a, a.account(), b.account(), 10_000).status()).isEqualTo(400);

        Res history = call(HttpMethod.GET, "/api/account-status-history/" + a.account(), a.token(), null);
        assertThat((String) history.read("$.data[0].accountStatus")).isEqualTo("BLOCKED");
        assertThat((String) history.read("$.data[0].previousStatus")).isEqualTo("ACTIVE");
        assertThat((String) history.read("$.data[0].changedBy")).isEqualTo("admin");
        assertThat((String) history.read("$.data[0].reason")).isEqualTo("Nghi ngờ gian lận");

        assertThat(call(HttpMethod.GET, "/api/account-status-history/" + a.account(), b.token(), null).status()).isEqualTo(403);
    }

    @Test
    void thanhToanDinhKyLoiMotLenhKhongHuyCacLenhKhac() throws Exception {
        Customer a = newCustomer(), poor = newCustomer(), target = newCustomer();
        deposit(a.account(), 100_000);

        Res p1 = call(HttpMethod.POST, "/api/periodical-payments", a.token(), Map.of(
                "sourceAccountNumber", a.account(), "targetAccountNumber", target.account(),
                "amount", 50_000, "period", "DAILY", "description", "Tiền điện"));
        assertThat(p1.status()).as(p1.body()).isEqualTo(201);
        Res p2 = call(HttpMethod.POST, "/api/periodical-payments", poor.token(), Map.of(
                "sourceAccountNumber", poor.account(), "targetAccountNumber", target.account(),
                "amount", 10_000, "period", "DAILY"));
        assertThat(p2.status()).isEqualTo(201);

        PeriodicalPaymentRunner.RunResult result = runner.runDuePayments(LocalDate.now().plusDays(1));
        assertThat(result.succeeded()).isGreaterThanOrEqualTo(1);
        assertThat(result.failed()).isGreaterThanOrEqualTo(1);

        assertThat(balance(a)).isEqualByComparingTo("50000");
        assertThat(balance(target)).isEqualByComparingTo("50000");

        Res alerts = call(HttpMethod.GET, "/api/alerts", poor.token(), null);
        List<String> messages = alerts.read("$.data.items[*].description");
        assertThat(messages).anyMatch(m -> m.contains("chưa thực hiện được"));

        Integer id = p1.read("$.data.id");
        assertThat(call(HttpMethod.PATCH, "/api/periodical-payments/" + id + "/status?status=INACTIVE", poor.token(), null).status()).isEqualTo(403);
    }

    @Test
    void baoCaoKhongCongTrungGiaoDichChuyenKhoan() throws Exception {
        Customer x = newCustomer(), y = newCustomer();
        LocalDateTime start = LocalDateTime.now();
        deposit(x.account(), 200_000);
        assertThat(transfer(x, x.account(), y.account(), 30_000).status()).isEqualTo(200);
        LocalDateTime end = LocalDateTime.now().plusSeconds(1);

        Res report = call(HttpMethod.POST, "/api/reports/generate", admin(), Map.of(
                "startAt", start.toString(), "endAt", end.toString(), "reportType", "DAILY"));
        assertThat(report.status()).as(report.body()).isEqualTo(200);
        assertThat(((Number) report.read("$.data.numberOfTransactions")).intValue()).isEqualTo(2);
        assertThat(new BigDecimal(report.read("$.data.totalAmount").toString())).isEqualByComparingTo("230000");
    }

    @Test
    void tokenSaiTraVe401VaTimKiemChiThayDuLieuCuaMinh() throws Exception {
        Res bad = call(HttpMethod.GET, "/api/auth/me", "abc.def.ghi", null);
        assertThat(bad.status()).isEqualTo(401);
        assertThat((String) bad.read("$.resultCode")).isEqualTo("401");

        Customer a = newCustomer(), b = newCustomer();
        deposit(a.account(), 300_000);
        deposit(b.account(), 300_000);
        Res search = call(HttpMethod.POST, "/api/transactions/search", b.token(), Map.of());
        List<String> accounts = search.read("$.data.items[*].accountNumber");
        assertThat(accounts).isNotEmpty().allMatch(acc -> acc.equals(b.account()));

        Res me = call(HttpMethod.GET, "/api/auth/me", a.token(), null);
        assertThat((String) me.read("$.data.role")).isEqualTo("USER");
        assertThat((String) me.read("$.data.accounts[0].accountNumber")).isEqualTo(a.account());
    }
}
