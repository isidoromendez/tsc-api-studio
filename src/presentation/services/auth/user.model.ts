import { type Connection, type Model, Schema } from 'mongoose';
import type { User } from '../../interfaces/user';

const UserSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);

export type UserModel = Model<User>;

/** Registers the model once per connection (a new model per request leaked connections). */
export function createUserModel(connection: Connection): UserModel {
  return (connection.models.User as UserModel | undefined) ?? connection.model<User>('User', UserSchema, 'users');
}
