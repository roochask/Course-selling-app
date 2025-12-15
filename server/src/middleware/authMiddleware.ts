import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "../config/index.js";


export function authMiddleware(role: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        const token = req.headers["authorization"];
        
        if(!token) {
            res.status(401).json({
                message: "Access token missing"
            })
            return;
        }

        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

        if(!decoded) {
            res.status(401).json({
                message: "Invalid token"
            })
            return;
        } else {
            req.userId = decoded.userId;
            req.role = decoded.role;

            if(!["admin", "user"].includes(decoded.role)) {
                res.status(403).json({
                    message: "Forbidden: Insufficient role"
                })
                return;
            }
            next();
        }
    }
}