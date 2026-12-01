import type {
    AppointmentRequestSubmission,
    BudgetRequestSubmission,
    FleetRequestSubmission,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

export type ApiAppointmentRequest = {
    tipo_vehiculo: AppointmentRequestSubmission["vehicleType"];
    marca_modelo: string;
    matricula: string;
    tipo_cliente: AppointmentRequestSubmission["customerType"];
    tipo_operacion: AppointmentRequestSubmission["operationType"];
    fecha_preferida: string;
    franja_horaria_preferida: AppointmentRequestSubmission["preferredTime"];
    detalles: string;
    nombre: string;
    empresa: string | null;
    telefono: string;
    email: string;
    privacidad_aceptada: boolean;
};

export type ApiBudgetRequest = {
    tipo_vehiculo: BudgetRequestSubmission["vehicleType"];
    marca_modelo: string;
    matricula: string | null;
    kilometraje: number | null;
    tipo_operacion: BudgetRequestSubmission["operationType"];
    detalles: string;
    nombre: string;
    empresa: string | null;
    telefono: string;
    email: string;
    privacidad_aceptada: boolean;
};

export type ApiFleetRequest = {
    empresa: string;
    cif: string | null;
    tamano_flota: number;
    tipos_vehiculo: FleetRequestSubmission["vehicleTypes"];
    tipo_servicio: FleetRequestSubmission["serviceType"];
    detalles: string | null;
    nombre_contacto: string;
    email: string;
    telefono: string;
    privacidad_aceptada: boolean;
};