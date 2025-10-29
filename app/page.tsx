"use client"

import { useState, useEffect } from "react"
import SplashScreen from "@/components/splash-screen"
import MainPage from "@/components/main-page"

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 3500)

    return () => clearTimeout(timer)
  }, [])

  return <main className="min-h-screen bg-background">{showSplash ? <SplashScreen /> : <MainPage />}</main>
}
