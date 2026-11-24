export type CurriculumEstado =
    | "pendiente"
    | "preseleccionado"
    | "descartado";

export type AdminCurriculum = {
    id: number;
    nombre: string;
    email: string;
    telefono: string | null;
    mensaje: string | null;
    archivo_nombre: string;
    fecha: string;
    fecha_consentimiento: string | null;
    estado: CurriculumEstado;
    favorito: boolean;
    eliminado_en: string | null;
    fecha_actualizacion: string | null;
};

export type AdminCurriculumFilters = {
    busqueda?: string;
    estado?: CurriculumEstado;
    favorito?: boolean;
    papelera?: boolean;
    limit: number;
    offset: number;
};

export type AdminCurriculumPage = {
    items: AdminCurriculum[];
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
};

export type AdminCurriculumStats = {
    total: number;
    pendientes: number;
    preseleccionados: number;
    descartados: number;
    favoritos: number;
    papelera: number;
};

export type AdminCurriculumPreview = {
    content: ArrayBuffer;
    contentType: "application/pdf";
    filename: string;
};