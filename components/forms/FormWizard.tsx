'use client'

import { ReactNode } from 'react'

interface Step {
  id: number
  title: string
  description: string
}

interface FormWizardProps {
  steps: Step[]
  currentStep: number
  children: ReactNode
}

export default function FormWizard({ steps, currentStep, children }: FormWizardProps) {
  const currentStepData = steps.find((s) => s.id === currentStep) || steps[0]
  const progress = (currentStep / steps.length) * 100

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* Mobile Progress (visible on small screens) */}
      <div className="md:hidden px-6 py-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Langkah {currentStep} dari {steps.length}
            </span>
            <h3 className="text-lg font-bold text-gray-900 mt-1">
              {currentStepData.title}
            </h3>
          </div>
          <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold">
            {currentStep}
          </div>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {currentStepData.description}
        </p>
      </div>

      {/* Desktop Stepper (hidden on small screens) */}
      <div className="hidden md:block px-6 py-4 border-b overflow-x-auto">
        <div className="flex items-center justify-between min-w-max">
          {steps.map((step, index) => {
            const isCompleted = currentStep > step.id
            const isCurrent = currentStep === step.id

            return (
              <div key={step.id} className="flex items-center">
                <div className="flex items-center relative">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors duration-200 z-10 ${
                      isCompleted
                        ? 'bg-green-500 text-white'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-50'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {isCompleted ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>

                  <div className="ml-3 w-max">
                    <div
                      className={`text-sm font-semibold ${
                        isCurrent
                          ? 'text-blue-600'
                          : isCompleted
                          ? 'text-gray-900'
                          : 'text-gray-500'
                      }`}
                    >
                      {step.title}
                    </div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>
                </div>

                {index < steps.length - 1 && (
                  <div className="w-12 mx-4 h-0.5 bg-gray-200">
                    <div
                      className={`h-full transition-all duration-500 ${
                        currentStep > step.id ? 'bg-green-500' : 'bg-transparent'
                      }`}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">{children}</div>
    </div>
  )
}
