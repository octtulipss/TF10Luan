import React, { useState, useMemo, forwardRef, useImperativeHandle, Ref } from 'react';
import { ImageUploaderProps, ImageUploaderRef, UploadStatus } from './types'; 


const ProductImageUploader: React.ForwardRefRenderFunction<ImageUploaderRef, ImageUploaderProps> = (

    { productModel, onUploadSuccess }: ImageUploaderProps, 

    ref: Ref<ImageUploaderRef> 
) => {
    

    const [file, setFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isEnabled, setIsEnabled] = useState(true); 


    const currentStatus: UploadStatus = isEnabled ? uploadStatus : 'disabled';


    useImperativeHandle(ref, () => ({
        enabled() {
            console.log('Uploader: Habilitado imperativamente.');
            setIsEnabled(true);
            setUploadStatus('idle'); 
        },
        disabled() {
            console.log('Uploader: Desabilitado imperativamente.');
            setIsEnabled(false);
            setUploadStatus('disabled'); 
            setFile(null); 
        }
    }));



    const handleUpload = async () => {
        if (!file || !isEnabled || currentStatus === 'loading') return;

        setUploadStatus('loading');
        setErrorMessage(null);


        const url = `/api/products/${productModel.id}/image`;
        const formData = new FormData();
        formData.append('image', file); 

        try {
            const response = await fetch(url, { method: 'POST', body: formData });

            if (!response.ok) {
                const errorText = await response.text();
                let message = `Erro de rede ou servidor: ${response.status}`;
                try {
                    const errorJson = JSON.parse(errorText);
                    message = errorJson.message || message;
                } catch {}
                throw new Error(message);
            }

            // Sucesso
            setUploadStatus('success');
            setFile(null); 
            
            if (onUploadSuccess) {
                onUploadSuccess();
            }

        } catch (error) {
            console.error('Erro durante o upload:', error);
            setUploadStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Falha ao processar a requisição.');
        } finally {
            // Volta para 'idle' após um tempo
            if (uploadStatus !== 'disabled') {
                setTimeout(() => setUploadStatus('idle'), 5000); 
            }
        }
    };

    // Feedback Visual (Bootstrap classes)
    const renderStatusFeedback = useMemo(() => {
        switch (currentStatus) {
            case 'loading':
                return <div className="alert alert-info mt-3" role="alert">Carregando... Por favor, aguarde.</div>;
            case 'success':
                return <div className="alert alert-success mt-3" role="alert">✅ Imagem enviada com sucesso!</div>;
            case 'error':
                return <div className="alert alert-danger mt-3" role="alert">❌ Erro no upload: **{errorMessage}**</div>;
            case 'disabled':
                return <div className="alert alert-secondary mt-3" role="alert">Componente desabilitado pelo sistema.</div>;
            case 'idle':
            default:
                return null;
        }
    }, [currentStatus, errorMessage]);
    

    const isDisabled = !isEnabled || !file || currentStatus === 'loading';

    return (
        <div className="card shadow-sm p-4">
            <h5 className="card-title">Upload de Imagem para: **{productModel.name}**</h5>
            <p className="card-subtitle mb-2 text-muted">ID: {productModel.id}</p>
            
            <div className="input-group mb-3">
                <input
                    type="file"
                    className="form-control"
                    id="productImageInput"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}

                    disabled={!isEnabled || currentStatus === 'loading'}
                />
                <button
                    className={`btn ${file && isEnabled ? 'btn-primary' : 'btn-outline-secondary'}`}
                    type="button"
                    onClick={handleUpload}

                    disabled={isDisabled}
                >
                    {currentStatus === 'loading' ? 'Enviando...' : 'Fazer Upload'}
                </button>
            </div>

            {/* Exibe o feedback de status */}
            {renderStatusFeedback}
        </div>
    );
};


export default forwardRef(ProductImageUploader);

export type { ImageUploaderRef };