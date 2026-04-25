import { logger } from "@/lib/logger";
import type { CreateUserInput, ServiceResponse, User } from "@/lib/types";
import { userRepository } from "@/repositories/user.repo";
import { auditService } from "@/services/audit.service";
import { validateUserInput } from "@/validators/user.validator";

export const userService = {
  async create(input: CreateUserInput): Promise<ServiceResponse<User>> {
    const validationError = validateUserInput(input);
    if (validationError) {
      return { ok: false, message: validationError };
    }

    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      return {
        ok: false,
        message: "A user with this email already exists.",
      };
    }

    const user = await userRepository.create(input);
    await auditService.log({
      userId: user.id,
      action: "user.created",
      status: "created",
      details: `User onboarded with email ${user.email}`,
    });
    logger.info("User created", { userId: user.id });

    return { ok: true, message: "User onboarded successfully.", data: user };
  },
};
