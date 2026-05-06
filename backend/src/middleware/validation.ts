import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void | Response => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map((detail) => ({
        campo: detail.path.join('.'),
        mensagem: detail.message,
      }));

      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        detalhes: errors,
      });
    }

    return next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void | Response => {
    const { error } = schema.validate(req.query, { abortEarly: false });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Invalid query parameters',
        detalhes: error.details.map((d) => d.message),
      });
    }

    return next();
  };
};