import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const banners = [
  { id: 1, src: "https://via.placeholder.com/1200x400?text=Banner+1", alt: "Banner 1" },
  { id: 2, src: "https://via.placeholder.com/1200x400?text=Banner+2", alt: "Banner 2" },
  { id: 3, src: "https://via.placeholder.com/1200x400?text=Banner+3", alt: "Banner 3" },
];

export default function BannerCarousel() {
  return (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      slidesPerView={1}
      loop
      autoplay={{ delay: 4000, disableOnInteraction: false }}
      navigation
      pagination={{ clickable: true }}
      className="banner-swiper group w-full"
    >
      {banners.map((banner) => (
        <SwiperSlide key={banner.id}>
          <img
            src={banner.src}
            alt={banner.alt}
            className="w-full h-auto object-cover"
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}