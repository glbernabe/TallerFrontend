
import { AdminSettingsApiRepository } from "@/infrastructure/api/admin/preferences/AdminSettingsApiRepository";

import { GetAdminProfile } from "@/core/admin/preferences/application/use-cases/GetAdminProfile";
import { UpdateAdminProfile } from "@/core/admin/preferences/application/use-cases/UpdateAdminProfile";

import { GetAdminPreferences } from "@/core/admin/preferences/application/use-cases/GetAdminPreferences";
import { UpdateAdminPreferences } from "@/core/admin/preferences/application/use-cases/UpdateAdminPreferences";

import { ChangeAdminPassword } from "@/core/admin/preferences/application/use-cases/ChangeAdminPassword";


const repository = new AdminSettingsApiRepository();


/* ============================================================
   PERFIL
   ============================================================ */

export const getAdminProfile =
    new GetAdminProfile(repository);

export const updateAdminProfile =
    new UpdateAdminProfile(repository);


/* ============================================================
   PREFERENCIAS
   ============================================================ */

export const getAdminPreferences =
    new GetAdminPreferences(repository);

export const updateAdminPreferences =
    new UpdateAdminPreferences(repository);


/* ============================================================
   SEGURIDAD
   ============================================================ */

export const changeAdminPassword =
    new ChangeAdminPassword(repository);
