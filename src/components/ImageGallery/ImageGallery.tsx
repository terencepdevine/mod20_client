import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { MediaImage } from "@mod20/types";
import ImageModal from "../ImageModal/ImageModal";
import { imageDimensions, imageSrc } from "../../utils/mediaImages";
import "swiper/css";
import "./ImageGallery.scss";
import IconImageLarge from "../IconImageLarge/IconImageLarge";

interface ImageGalleryProps {
  images: MediaImage[];
  // The entry's name: the alt text of images that have none
  name: string;
}

/**
 * An entry's gallery at the large size: a grid on desktop, a slider on
 * phones. Each image is a button that opens the enlarged view.
 */
const ImageGallery: React.FC<ImageGalleryProps> = ({ images, name }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!images || images.length === 0) {
    return null;
  }

  const displayImages = images.slice(0, 4);
  const [featuredImage, ...thumbnailImages] = displayImages;
  const remainingCount = images.length - 4;

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setIsModalOpen(true);
  };

  // Only the first image shows near the top of the page; the rest load as they come into view
  const picture = (image: MediaImage, index: number, className?: string) => (
    <img
      src={imageSrc(image, "large")}
      {...imageDimensions(image, "large")}
      alt={image.alt || name}
      loading={index === 0 ? "eager" : "lazy"}
      className={className}
    />
  );

  return (
    <div className="image-gallery">
      {/* Desktop Grid View */}
      <div className="image-gallery__desktop">
        {featuredImage && (
          <div className="image-gallery__item image-gallery__item--featured">
            <IconImageLarge className="image-gallery__icon" />
            <button type="button" className="image-gallery__button" onClick={() => handleImageClick(0)}>
              {picture(featuredImage, 0, "image-gallery__image image-gallery__image--clickable")}
            </button>
          </div>
        )}
        {thumbnailImages.length > 0 && (
          <div className="image-gallery__thumbnails">
            {thumbnailImages.map((image, index) => {
              const isLastImage = index === thumbnailImages.length - 1;
              const showOverlay = isLastImage && remainingCount > 0;

              return (
                <div
                  key={image.id}
                  className={`image-gallery__item ${
                    showOverlay ? "image-gallery__item--overlay" : ""
                  }`}
                >
                  {!showOverlay && (
                    <IconImageLarge className="image-gallery__icon" />
                  )}
                  <button type="button" className="image-gallery__button" onClick={() => handleImageClick(index + 1)}>
                    {picture(image, index + 1, "image-gallery__image image-gallery__image--clickable")}
                  </button>
                  {showOverlay && (
                    <div className="image-gallery__overlay">
                      +{remainingCount}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Slider View */}
      <div className="image-gallery__mobile">
        <Swiper
          loop={true}
          centeredSlides={true}
          slidesPerView="auto"
          spaceBetween={12}
          onSlideChange={(swiper) => {
            setSelectedImageIndex(swiper.realIndex);
          }}
          className="image-gallery__swiper"
        >
          {images.map((image, index) => (
            <SwiperSlide key={image.id}>
              <button type="button" className="image-gallery__button" onClick={() => handleImageClick(index)}>
                {picture(image, index)}
              </button>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Shared Modal */}
      <ImageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        images={images}
        currentImageIndex={selectedImageIndex}
        name={name}
      />
    </div>
  );
};

export default ImageGallery;
