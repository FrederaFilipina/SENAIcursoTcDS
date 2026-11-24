
import * as service from "../services/amizadesService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listar = asyncHandler(async (req, res) => {
  res.json(await service.listar(req.usuario.id));
});

export const solicitar = asyncHandler(async (req, res) => {
  const id_amizade = await service.solicitar(
    req.usuario.id,
    req.body.id_amigo
  );

  res.status(201).json({ id_amizade });
});

export const aceitar = asyncHandler(async (req, res) => {
  const resultado = await service.aceitar(
    req.usuario.id,
    req.params.id
  );

  res.json(resultado);
});

export const recusar = asyncHandler(async (req, res) => {
  const resultado = await service.recusar(
    req.usuario.id,
    req.params.id
  );

  res.json(resultado);
});

export const bloquear = asyncHandler(async (req, res) => {
  res.json(
    await service.bloquear(req.usuario.id, req.params.id)
  );
});

export const desbloquear = asyncHandler(async (req, res) => {
  res.json(
    await service.desbloquear(req.usuario.id, req.params.id)
  );
});
