import mongoose, { Schema, type Model } from "mongoose";

export interface IClient {
  clientName: string;
  businessName: string;
  domainName: string;
  domainPurchasedDate: string;
  domainRenewalDate: string;
  phone: string;
  email: string;
  password: string;
  completedDate: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },
    businessName: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
    },
    domainName: {
      type: String,
      default: "",
      trim: true,
    },
    domainPurchasedDate: {
      type: String,
      default: "",
      trim: true,
    },
    domainRenewalDate: {
      type: String,
      default: "",
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
    },
    password: {
      type: String,
      default: "",
      trim: true,
    },
    completedDate: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Client: Model<IClient> =
  (mongoose.models.Client as Model<IClient> | undefined) ||
  mongoose.model<IClient>("Client", ClientSchema);

export default Client;
