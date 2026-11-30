import { GetAdminOpeningHours } from "@/core/opening-hours/application/use-cases/GetAdminOpeningHours";
import { UpdateAdminOpeningHours } from "@/core/opening-hours/application/use-cases/UpdateAdminOpeningHours";

import { AdminOpeningHoursApiRepository } from "@/infrastructure/api/admin/opening-hours/AdminOpeningHoursApiRepository";

const repository = new AdminOpeningHoursApiRepository();

export const getAdminOpeningHours =
    new GetAdminOpeningHours(repository);

export const updateAdminOpeningHours =
    new UpdateAdminOpeningHours(repository);