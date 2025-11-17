import { Request, Response, NextFunction } from "express";
import { body, validationResult, ValidationChain } from "express-validator";
import DOMPurify from "isomorphic-dompurify";
const sanitizeInput = DOMPurify.sanitize; // Gonna use this for all inputs in case some values might get stored in the db

/* Using a library to validate the types passed in */
export function validatePositiveInt(
    paramName: string,
    validator: (field: string) => ValidationChain = body,
) {
    return [
        validator(paramName).notEmpty().isInt({ min: 1 }).toInt(),
        (req: Request, res: Response, next: NextFunction) => {
            console.log(req.query);
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(403).json({ msg: "Invalid id" });
            }
            next();
        },
    ];
}

export function validatePositiveFloat(
    paramName: string,
    validator: (field: string) => ValidationChain = body,
) {
    return [
        validator(paramName).notEmpty().isFloat({ min: 0 }).toFloat(),
        (req: Request, res: Response, next: NextFunction) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(403).json({ msg: "Invalid id" });
            }
            next();
        },
    ];
}

export function validateString(
    paramName: string,
    validator: (field: string) => ValidationChain = body,
): Array<
    | ValidationChain
    | ((req: Request, res: Response, next: NextFunction) => void)
> {
    return [
        validator(paramName)
            .notEmpty()
            .isString()
            .customSanitizer(sanitizeInput),
        (req: Request, res: Response, next: NextFunction) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(403).json({ msg: "Invalid string" });
            }
            next();
        },
    ];
}

export function validateEmail(
    paramName: string,
    validator: (field: string) => ValidationChain = body,
) {
    return [
        validator(paramName)
            .notEmpty()
            .isString()
            .isEmail()
            .customSanitizer(sanitizeInput),
        (req: Request, res: Response, next: NextFunction) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(403).json({ msg: "Invalid email" });
            }
            next();
        },
    ];
}

export function validateBoolean(
    paramName: string,
    validator: (field: string) => ValidationChain = body,
) {
    return [
        validator(paramName).notEmpty().isBoolean().toBoolean(),
        (req: Request, res: Response, next: NextFunction) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(403).json({ msg: "Invalid boolean" });
            }
            next();
        },
    ];
}
