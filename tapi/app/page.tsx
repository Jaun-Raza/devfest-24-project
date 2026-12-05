import Hero from '@/components/Hero'
import Footer from '@/components/partials/Footer'
import Header from '@/components/partials/Header'
import Product from '@/components/Product'
import React from 'react'

const page = () => {
  return (
    <>
      <Header />
      <Hero id='home' />
      <Product id='shop' />
      <Footer />
    </>
  )
}

export default page