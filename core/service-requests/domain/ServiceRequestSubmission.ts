export type AppointmentVehicleType =
    | "van"
    | "truck"
    | "bus"
    | "fuso"
    | "other";

export type CustomerType = "yes" | "no";

export type ServiceOperationType =
    | "maintenance"
    | "repair"
    | "diagnosis"
    | "other";

export type PreferredTime =
    | "morning"
    | "afternoon"
    | "any";

export type FleetVehicleType =
    | "vans"
    | "trucks"
    | "buses"
    | "fuso"
    | "other";

export type FleetServiceType =
    | "maintenance"
    | "diagnosisRepair"
    | "spareParts"
    | "fleetSupport"
    | "other";

/**
 * Datos enviados por el formulario público de cita previa.
 */
export type AppointmentRequestSubmission = {
    vehicleType: AppointmentVehicleType;
    makeModel: string;
    registration: string;
    customerType: CustomerType;
    operationType: ServiceOperationType;
    preferredDate: string;
    preferredTime: PreferredTime;
    details: string;
    name: string;
    company: string | null;
    phone: string;
    email: string;
    privacy: boolean;
};

/**
 * Datos enviados por el formulario público de presupuesto.
 */
export type BudgetRequestSubmission = {
    vehicleType: AppointmentVehicleType;
    makeModel: string;
    registration: string | null;
    mileage: number | null;
    operationType: ServiceOperationType;
    details: string;
    name: string;
    company: string | null;
    phone: string;
    email: string;
    privacy: boolean;
};

/**
 * Datos enviados por el formulario público de flotistas.
 */
export type FleetRequestSubmission = {
    company: string;
    taxId: string | null;
    fleetSize: number;
    vehicleTypes: FleetVehicleType[];
    serviceType: FleetServiceType;
    details: string | null;
    contactName: string;
    email: string;
    phone: string;
    privacy: boolean;
};