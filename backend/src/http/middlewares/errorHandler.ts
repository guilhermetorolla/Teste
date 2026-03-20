import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { AppError } from "@shared/errors/AppError";
import { ZodError } from "zod";

export function errorHandler(
  error: FastifyError | Error,
  _req: FastifyRequest,
  reply: FastifyReply
) {
  // Erros de domínio conhecidos
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      success: false,
      error: {
        code: error.code ?? "APP_ERROR",
        message: error.message,
      },
    });
  }

  // Erros de validação Zod
  if (error instanceof ZodError) {
    return reply.status(422).send({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Dados inválidos.",
        fields: error.flatten().fieldErrors,
      },
    });
  }

  // Erros do Fastify (ex: 404 de rota não encontrada)
  if ("statusCode" in error && typeof error.statusCode === "number") {
    return reply.status(error.statusCode).send({
      success: false,
      error: { code: "HTTP_ERROR", message: error.message },
    });
  }

  // Erro inesperado
  console.error("[UNHANDLED ERROR]", error);
  return reply.status(500).send({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Erro interno do servidor." },
  });
}
