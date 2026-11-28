import React, { useEffect, useState, useCallback } from 'react';
import '../App.css';

const PosterModal = ({ onClose, handleCreate, posterToEdit, isUploading }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleClose = () => {
        if (isUploading || isSubmitting) {
            return; // Prevent closing while uploading
        }
        setIsClosing(true);
        setTimeout(() => {
            onClose(); 
        }, 300);
    };

    useEffect(() => {
        if (isClosing) {
            setIsVisible(false);
        }
    }, [isClosing]);

    const MAX_IMAGE_SIZE = 500 * 1024; // 500KB

    // Resize and compress image using canvas
    const resizeAndCompressImage = (file, maxWidth = 1024, maxHeight = 1024, quality = 0.7) => {
        return new Promise((resolve, reject) => {
            const img = new window.Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > maxWidth || height > maxHeight) {
                    if (width > height) {
                        height = Math.round((maxWidth / width) * height);
                        width = maxWidth;
                    } else {
                        width = Math.round((maxHeight / height) * width);
                        height = maxHeight;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return reject(new Error('Image compression failed'));
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            const base64 = reader.result.split(',')[1];
                            resolve({ base64, type: blob.type, size: blob.size });
                        };
                        reader.onerror = reject;
                        reader.readAsDataURL(blob);
                    },
                    'image/jpeg',
                    quality
                );
            };
            img.onerror = reject;
            const reader = new FileReader();
            reader.onload = (e) => {
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleFormSubmit = async (event) => {
        event.preventDefault();
        if (isUploading || isSubmitting) {
            return;
        }
        setIsSubmitting(true);
        try {
            const formData = new FormData(event.target);
            const data = Object.fromEntries(formData.entries());
            const imageFile = event.target.image.files[0];
            if (imageFile) {
                if (!['image/jpeg', 'image/png'].includes(imageFile.type)) {
                    alert('Only JPEG and PNG images are allowed.');
                    setIsSubmitting(false);
                    return;
                }
                // Resize and compress
                const { base64, type, size } = await resizeAndCompressImage(imageFile);
                if (size > MAX_IMAGE_SIZE) {
                    alert('Image is too large after compression (max 500KB). Please choose a smaller image.');
                    setIsSubmitting(false);
                    return;
                }
                data.image = base64;
                data.imageType = type;
            }
            await handleCreate(data);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={(isUploading || isSubmitting) ? undefined : handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()}
                style={{ position: 'relative' }}
            >
                <h2 className="modal-title">{posterToEdit ? 'Edit Poster' : 'Post a New Poster'}</h2>

                <form id="poster-form" onSubmit={handleFormSubmit}>
                    <div>
                        <h3>Poster Title:</h3>
                        <input 
                            type="text" 
                            className="notice-title"
                            defaultValue={posterToEdit?.title || ""}
                            name="title" 
                            maxLength="80" 
                            required 
                            placeholder="Enter poster title"
                        />
                    </div>

                    <div>
                        <h3>Description:</h3>
                        <textarea 
                            className="desc" 
                            name="description" 
                            defaultValue={posterToEdit?.description || ""}
                            maxLength="1024" 
                            placeholder="Describe your poster"
                            rows="3"
                        />
                    </div>

                    <div>
                        <h3>Your Name:</h3>
                        <input 
                            type="text" 
                            className="notice-title"
                            defaultValue={posterToEdit?.author || ""}
                            name="author" 
                            maxLength="100" 
                            required 
                            placeholder="Enter your name"
                        />
                    </div>

                    <div>
                        <h3>Duration:</h3>
                        <select
                            name="duration"
                            className="notice-title"
                            defaultValue={posterToEdit ? "" : "1"}
                        >
                            {posterToEdit && <option value="">Keep current</option>}
                            <option value="1">1 day</option>
                            <option value="2">2 days</option>
                            <option value="3">3 days</option>
                            <option value="7">1 week</option>
                            <option value="14">2 weeks</option>
                            <option value="30">1 month</option>
                        </select>
                    </div>

                    <div>
                        <h3>Image (Optional):</h3>
                        <input
                            type="file"
                            name="image"
                            accept="image/*"
                            className="notice-title"
                        />
                    </div>

                    <div className="button-container">
                        <button 
                            type="button" 
                            onClick={handleClose} 
                            className="danger-button"
                            disabled={isUploading || isSubmitting}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="green-button"
                            disabled={isUploading || isSubmitting}
                        >
                            {isUploading
                                ? 'Uploading...'
                                : isSubmitting
                                    ? (posterToEdit ? 'Saving...' : 'Posting...')
                                    : (posterToEdit ? 'Save Changes' : 'Post Poster')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PosterModal;
