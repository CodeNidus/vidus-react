import React, { forwardRef, useImperativeHandle, useState } from 'react';
import './Dialog.css';

const VCDialog = forwardRef(({ title = '', open, onClose, children }, ref) => {
    const [model, setModel] = useState(!!open);

    const show = (status = true) => {
        setModel(status);
    };

    useImperativeHandle(ref, () => ({
        show,
    }), []);

    // keep internal state in sync if the parent controls `open`
    React.useEffect(() => {
        if (typeof open === 'boolean') {
            setModel(open);
        }
    }, [open]);

    const handleBackdropClick = () => {
        show(false);
        onClose?.();
    };

    return (
        <div
            className="vidus-dialog-box"
            style={{ display: model ? undefined : 'none' }}
        >
            <div className="vidus-dialog-box-content">
                {title && title !== '' && (
                    <div className="vidus-dialog-box-title">
                        {title}
                    </div>
                )}
                <div className="vidus-dialog-box-body">
                    {children}
                </div>
            </div>
            <div
                className="vidus-dialog-box-back"
                onClick={handleBackdropClick}
            />
        </div>
    );
});

export default VCDialog;

