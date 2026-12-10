import { ZodError } from "zod";

export function validate(schema, property = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || property,
        message: issue.message
      }));
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: details
      });
    }
    req[property] = result.data;
    return next();
  };
}
