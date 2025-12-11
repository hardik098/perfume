'use client'

import React from 'react'

type ClientBlockWrapperProps = {
  component: React.ComponentType<Record<string, unknown>>
  props: Record<string, unknown>
}

export const ClientBlockWrapper: React.FC<ClientBlockWrapperProps> = ({ component: Component, props }) => {
  return <Component {...props} />
}

