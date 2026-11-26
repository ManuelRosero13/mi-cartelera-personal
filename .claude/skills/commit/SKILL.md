---
name: commit
description: Ejecuta las verificaciones y crea un commit en español siguiendo el orden docs, test y código de Mi Cartelera.
---

# /commit

1. Lee `AGENTS.md`, `docs/AUDITORIA.md` y el documento que especifica el cambio.
2. Revisa `git status` y `git diff`; no incluyas `.env`, claves, archivos ajenos ni cambios sin revisar.
3. Si el cambio agrega código, ejecuta `npm test` y `npx tsc --noEmit`. Si falla una verificación, detente y reporta el error sin crear el commit.
4. Comprueba que los commits `docs:` requeridos preceden al commit de código; para lógica de dominio, verifica que el commit `test:` precede al `feat:`.
5. Revisa el hook de Prettier y los archivos staged.
6. Crea un commit breve en español con el prefijo apropiado (`docs:`, `feat:`, `fix:`, `test:` o `chore:`). No hagas push.
7. Informa el hash, los archivos incluidos y las verificaciones que sí ejecutaste.