import { Token } from "./token.model.js";
import { DBRepository } from "../../db.repository.js";

class TokenRepository extends DBRepository {
  constructor() {
    super(Token);
  }
}

export const tokenRepository = new TokenRepository();
