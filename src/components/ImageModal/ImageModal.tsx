import { useState, useEffect } from "react";
import { MediaImage } from "@mod20/types";
import Modal from "../Modal/Modal";
import { imageDimensions, imageSrc } from "../../utils/mediaImages";
import "./ImageModal.scss";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: MediaImage[];
  currentImageIndex: number;
  // The entry's name: the alt text of images that have none
  name: string;
}

/** The enlarged view of a gallery: one image at its large size, and a row to switch between them */
const ImageModal: React.FC<ImageModalProps> = ({
  isOpen,
  onClose,
  images,
  currentImageIndex,
  name,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(currentImageIndex);

  // Reset selectedIndex when modal opens or currentImageIndex changes
  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(currentImageIndex);
    }
  }, [isOpen, currentImageIndex]);

  const currentImage = images[selectedIndex];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="image-modal">
        {currentImage && (
          <div className="image-modal__main">
            <img
              src={imageSrc(currentImage, "large")}
              {...imageDimensions(currentImage, "large")}
              alt={currentImage.alt || name}
              className="image-modal__image"
            />
          </div>
        )}
        {images.length > 1 && (
          <div className="image-modal__thumbnails">
            {images.map((image, index) => (
              <button
                key={image.id}
                className={`image-modal__thumbnail ${
                  index === selectedIndex ? "image-modal__thumbnail--active" : ""
                }`}
                onClick={() => setSelectedIndex(index)}
                type="button"
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === selectedIndex}
              >
                <img
                  src={imageSrc(image, "thumbnail")}
                  {...imageDimensions(image, "thumbnail")}
                  alt=""
                  loading="lazy"
                  className="image-modal__thumbnail-image"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ImageModal;
