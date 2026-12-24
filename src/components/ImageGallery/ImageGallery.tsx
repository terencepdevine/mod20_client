import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import ImageModal from "../ImageModal/ImageModal";
import "swiper/css";
import "./ImageGallery.scss";
import IconImageLarge from "../IconImageLarge/IconImageLarge";

interface ImageGalleryProps {
  images: string[];
  basePath?: string; // Prefix for each image; none when images are full addresses
  alt?: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  basePath = "",
  alt = "",
}) => {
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

  return (
    <div className="image-gallery">
      {/* Desktop Grid View */}
      <div className="image-gallery__desktop">
        {featuredImage && (
          <div className="image-gallery__item image-gallery__item--featured">
            <IconImageLarge className="image-gallery__icon" />
            <img
              src={`${basePath}${featuredImage}`}
              alt={`${alt} 1`}
              className="image-gallery__image image-gallery__image--clickable"
              onClick={() => handleImageClick(0)}
            />
          </div>
        )}
        {thumbnailImages.length > 0 && (
          <div className="image-gallery__thumbnails">
            {thumbnailImages.map((image, index) => {
              const isLastImage = index === thumbnailImages.length - 1;
              const showOverlay = isLastImage && remainingCount > 0;

              return (
                <div
                  key={index + 1}
                  className={`image-gallery__item ${
                    showOverlay ? "image-gallery__item--overlay" : ""
                  }`}
                >
                  {!showOverlay && (
                    <IconImageLarge className="image-gallery__icon" />
                  )}
                  <img
                    src={`${basePath}${image}`}
                    alt={`${alt} ${index + 2}`}
                    className="image-gallery__image image-gallery__image--clickable"
                    onClick={() => handleImageClick(index + 1)}
                  />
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
            <SwiperSlide key={index} onClick={() => handleImageClick(index)}>
              <img src={`${basePath}${image}`} alt={`${alt} ${index + 1}`} />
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
        basePath={basePath}
        alt={alt}
      />
    </div>
  );
};

export default ImageGallery;
