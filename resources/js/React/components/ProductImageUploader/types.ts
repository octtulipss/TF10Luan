// Define o modelo do produto
export type ProductModel = {
    id: number;
    name: string;
    price_times_thousand: number;
    created_at: Date;
    updated_at: Date;
};

// Interface das propriedades (Props) do componente
export interface ImageUploaderProps {
    productModel: ProductModel;
    onUploadSuccess?: () => void;
}

// Interface da referência (Ref) exposta pelo useImperativeHandle
export interface ImageUploaderRef {
    // Métodos para controle imperativo
    enabled: () => void;
    disabled: () => void;
}

// Tipos possíveis para o estado de feedback visual
export type UploadStatus = 'idle' | 'loading' | 'success' | 'error' | 'disabled';