import { useState, useEffect } from 'react';
import './PhotoCarousel.scss';

// Масив шляхів до ваших фотографій у папці public/images/carousel/
const photos = [
  '/images/carousel/slide1.webp',
  '/images/carousel/slide2.webp',
  '/images/carousel/slide3.webp',
  '/images/carousel/slide4.webp',
  '/images/carousel/slide5.webp'
];

const PhotoCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  // Автоматичне перегортання кожні 4 секунди
  useEffect(() => {
    const timer = setInterval(nextSlide, 4000); 
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="photo-carousel-container">
      <div className="photo-carousel">
        
        <div 
          className="photo-carousel__inner" 
          // Передаємо поточний індекс як CSS-змінну
          style={{ '--current-index': currentIndex } as React.CSSProperties}
        >
          {photos.map((photo, index) => {
            const isActive = index === currentIndex;
            return (
              <div 
                key={index} 
                className={`photo-carousel__slide ${isActive ? 'active' : ''}`}
              >
                <img src={photo} alt={`Slide ${index + 1}`} />
              </div>
            );
          })}
        </div>

        <button className="carousel-btn prev" onClick={prevSlide}>&#10094;</button>
        <button className="carousel-btn next" onClick={nextSlide}>&#10095;</button>

        <div className="carousel-dots">
          {photos.map((_, index) => (
            <span
              key={index}
              className={`dot ${currentIndex === index ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            ></span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PhotoCarousel;