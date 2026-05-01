"use client"

import { useRef, useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Star, TrendingUp, Users, Award, Percent, Users2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import { apiService, type ApiSlider } from "@/lib/api-service"

export function HeroSection() {
  const prevRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const [sliders, setSliders] = useState<ApiSlider[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [bannerSliders, setBannerSliders] = useState<ApiSlider[]>([])
  const [isBannerLoading, setIsBannerLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
    apiService.getSliders()
      .then(res => {
        if (res.success && res.data) {
          setSliders(res.data)
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false))

    setIsBannerLoading(true)
    apiService.getSlidersByType('banner')
      .then(res => {
        if (res.success && res.data) {
          setBannerSliders(res.data)
        }
      })
      .catch(console.error)
      .finally(() => setIsBannerLoading(false))
  }, [])

  return (
    <section className="relative">
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6 items-start">

          <div className={bannerSliders.length > 0 || isBannerLoading ? "lg:col-span-4" : "lg:col-span-6"}>
            <div className="space-y-3 sm:space-y-4 lg:space-y-6">

              <div className="relative">
                <Swiper
                  spaceBetween={8}
                  breakpoints={{
                    360: {
                      spaceBetween: 8,
                    },
                    640: {
                      spaceBetween: 10,
                    },
                    1024: {
                      spaceBetween: 12,
                    },
                    1280: {
                      spaceBetween: 16,
                    },
                  }}
                  grabCursor={true}
                  autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                  }}
                  pagination={{
                    clickable: true,
                    dynamicBullets: true,
                  }}
                  navigation={{
                    nextEl: nextRef.current,
                    prevEl: prevRef.current,
                  }}
                  modules={[Autoplay, Pagination, Navigation]}
                  className="w-full h-[200px] sm:h-[300px] lg:h-[450px]"
                >
                  {isLoading ? (
                    <SwiperSlide>
                      <div className="relative overflow-hidden shadow-2xl h-full rounded-lg bg-muted/20 flex items-center justify-center border border-border/10">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/60" />
                      </div>
                    </SwiperSlide>
                  ) : sliders.length > 0 ? (
                    sliders.map((slider) => (
                      <SwiperSlide key={slider.id}>
                        <div className="relative overflow-hidden shadow-2xl h-full rounded-lg">
                          <img
                            src={slider.image}
                            alt={slider.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 lg:bottom-6 lg:left-6 lg:right-6">
                            <div className="space-y-1 sm:space-y-2 text-center">
                              <h3 className="text-[20px] sm:text-2xl lg:text-3xl font-bold text-white drop-shadow-lg">{slider.title}</h3>
                              {slider.description && (
                                <p className="text-white/90 text-sm sm:text-base drop-shadow-md hidden sm:block max-w-lg mx-auto">{slider.description}</p>
                              )}
                              <Button asChild className="mt-2 sm:mt-3 bg-brand-500 hover:bg-brand-600 text-white border-0 text-sm sm:text-sm rounded-md shadow-lg shadow-brand-500/20 px-[14px] py-[6px]">
                                <Link href={slider.link || `/sliders/${slider.id}`}>Explore</Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </SwiperSlide>
                    ))
                  ) : (
                    <SwiperSlide>
                      <div className="relative overflow-hidden shadow-2xl h-full rounded-lg bg-muted/10 border border-border/10 flex flex-col items-center justify-center text-muted-foreground p-6 text-center">
                        <Star className="h-8 w-8 mb-3 opacity-20" />
                        <p className="font-medium text-sm">No active promotions at the moment.</p>
                      </div>
                    </SwiperSlide>
                  )}
                </Swiper>

                {/* Custom Navigation Buttons */}
                <button
                  ref={prevRef}
                  className="absolute left-1 sm:left-2 lg:left-4 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white dark:bg-black/50 dark:hover:bg-black/70 backdrop-blur-sm rounded-full p-2 transition-all duration-200 group cursor-pointer shadow-lg"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-800 dark:text-white group-hover:scale-110 transition-transform" />
                </button>
                <button
                  ref={nextRef}
                  className="absolute right-1 sm:right-2 lg:right-4 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white dark:bg-black/50 dark:hover:bg-black/70 backdrop-blur-sm rounded-full p-2 transition-all duration-200 group cursor-pointer shadow-lg"
                >
                  <ChevronRight className="w-6 h-6 text-gray-800 dark:text-white group-hover:scale-110 transition-transform" />
                </button>
              </div>

            </div>
          </div>

          {(bannerSliders.length > 0 || isBannerLoading) && (
            <div className="lg:col-span-2 space-y-3 sm:space-y-4 hidden lg:block">
              {isBannerLoading ? (
                <>
                  <div className="h-[180px] lg:h-[200px] xl:h-[217px] shadow-lg rounded-lg border-0 bg-muted animate-pulse" />
                  <div className="h-[180px] lg:h-[200px] xl:h-[217px] shadow-lg rounded-lg border-0 bg-muted animate-pulse" />
                </>
              ) : (
                bannerSliders.slice(0, 2).map((banner) => (
                  <Link key={banner.id} href={banner.link || `/sliders/${banner.id}`} className="block h-full cursor-pointer">
                    <Card className="relative overflow-hidden group h-[180px] lg:h-[200px] xl:h-[217px] shadow-lg rounded-lg border-0"
                      style={{
                        backgroundImage: `url(${banner.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                      }}>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-3 left-3 right-3 lg:bottom-4 lg:left-4 lg:right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <h3 className="text-white font-semibold text-base lg:text-lg drop-shadow-lg">{banner.title}</h3>
                        {banner.description && (
                          <p className="text-white/90 text-xs lg:text-sm drop-shadow-lg line-clamp-2">{banner.description}</p>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
