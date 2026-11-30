import * as service from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const cadastrar = asyncHandler(async(req,res)=>res.status(201).json(await service.cadastrar(req.body)));
export const login = asyncHandler(async(req,res)=>res.json(await service.login(req.body.email,req.body.senha)));
