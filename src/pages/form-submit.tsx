import '@fontsource/fira-code'
import Head from 'next/head'
import Script from 'next/script'
import React, { useEffect } from 'react'

import FormSubmitExample, { addFormSubmitValidations, FormSubmitLibrary } from '@components/form-submit'

declare global {
  interface Window {
    formSubmit: FormSubmitLibrary
  }
}

const FormSubmit = (): JSX.Element => {
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/form-submit-styles.css'
    document.head.appendChild(link)
    return () => {
      document.head.removeChild(link)
    }
  }, [])

  return (
    <>
      <Head>
        <title>form-submit example page | github.com/davidbowland/form-submit</title>
        <meta content="noindex, nofollow" name="robots" />
      </Head>
      <Script
        onReady={() => addFormSubmitValidations(window.formSubmit)}
        src="/form-submit.js"
        strategy="afterInteractive"
      />
      <main style={{ fontFamily: 'Fira Code' }} suppressHydrationWarning>
        <FormSubmitExample />
      </main>
    </>
  )
}

export default FormSubmit
