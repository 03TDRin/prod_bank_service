export type Role = "USER" | "ADMIN";
export type AccountStatus = "PENDING" | "ACTIVE" | "BLOCKED" | "CLOSED";
export type CustomerType = "INDIVIDUAL" | "CORPORATE";
export type PaymentPeriod = "DAILY" | "WEEKLY" | "MONTHLY";
export type ReportType = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
export type SubscriptionStatus = "ACTIVE" | "INACTIVE";
export type TransactionType = "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";

export type Page<T> = {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export type Account = {
  accountNumber: string;
  balance: number;
  customerFullName: string;
  customerPublicId: string;
  status: AccountStatus;
  dailyLimit: number;
  spentToday: number;
};

export type Me = {
  username: string;
  publicId: string;
  role: Role;
  fullName: string | null;
  email: string | null;
  phoneNumber: string | null;
  accounts: Account[];
};

export type Session = {
  username: string;
  role: Role;
  fullName: string | null;
};

export type Customer = {
  publicId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  type: CustomerType;
  createdDate: string;
  username?: string;
};

export type AccountRow = {
  accountNumber: string;
  customerFullName: string;
  customerPublicId: string;
  username: string;
  email: string;
  phoneNumber: string;
  balance: number;
  dailyLimit: number;
  status: AccountStatus;
};

export type Receiver = { accountNumber: string; fullName: string };

export type Transaction = {
  transactionId: string;
  type: TransactionType;
  direction: "IN" | "OUT";
  accountNumber: string;
  receiverNumber: string | null;
  amount: number;
  balanceAfter: number | null;
  description: string | null;
  transactionDate: string;
};

export type Payment = {
  id: number;
  sourceAccountNumber: string;
  targetAccountNumber: string;
  targetName: string;
  amount: number;
  period: PaymentPeriod;
  status: SubscriptionStatus;
  description: string | null;
  lastProcessedDate: string | null;
  nextRunDate: string | null;
};

export type Alert = {
  id: number;
  description: string;
  isRead: boolean;
  timestamp: string;
  accountNumber: string;
};

export type StatusHistory = {
  accountNumber: string;
  previousStatus: AccountStatus | null;
  accountStatus: AccountStatus;
  reason: string | null;
  changedBy: string | null;
  dateTime: string;
};

export type Report = {
  publicId: string;
  reportType: ReportType;
  numberOfTransactions: number;
  totalAmount: number;
  averageAmount: number;
  maximumAmount: number;
  minimumAmount: number;
  startAt: string;
  endAt: string;
  timestamp: string;
};


export type PiggyBankStatus = "ACTIVE" | "COMPLETED" | "CLOSED";

export type PiggyBankTransactionType = "DEPOSIT" | "WITHDRAW";

export type PiggyBank = {
  id: number;
  name: string;
  description: string | null;
  targetAmount: number;
  currentAmount: number;
  priority: number;
  deadline: string;
  status: PiggyBankStatus;
  accountNumber: string;
  progressPercentage: number;
  createdAt: string;
  updatedAt: string;
};

export type PiggyBankTransaction = {
  id: number;
  piggyBankId: number;
  piggyBankName: string;
  transactionType: PiggyBankTransactionType;
  amount: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
};

export type PiggyBankCreateRequest = {
  name: string;
  description?: string;
  targetAmount: number;
  priority: number;
  deadline: string;
  accountNumber: string;
};

export type PiggyBankMoneyRequest = {
  amount: number;
  description?: string;
};
