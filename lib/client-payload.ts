export interface ClientInput {
  clientName: string;
  businessName: string;
  domainName: string;
  domainPurchasedDate: string;
  domainRenewalDate: string;
  phone: string;
  email: string;
  password: string;
  completedDate: string;
}

export function pickClientPayload(body: Record<string, unknown>): ClientInput {
  const str = (key: string) =>
    typeof body[key] === "string" ? body[key].trim() : "";

  return {
    clientName: str("clientName"),
    businessName: str("businessName"),
    domainName: str("domainName"),
    domainPurchasedDate: str("domainPurchasedDate"),
    domainRenewalDate: str("domainRenewalDate"),
    phone: str("phone"),
    email: str("email"),
    password: str("password"),
    completedDate: str("completedDate"),
  };
}
