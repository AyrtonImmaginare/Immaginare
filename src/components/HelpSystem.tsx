// Componente de ayuda visual para usuarios no técnicos
import { useState } from "react";
import { Card, Button } from "@/components/ui";
import { HelpCircle, X, ChevronRight, CheckCircle, AlertTriangle, Info } from "lucide-react";

interface HelpStep {
  id: string;
  title: string;
  description: string;
  icon: 'success' | 'warning' | 'info';
  action?: string;
}

interface SectionHelpProps {
  title: string;
  description: string;
  steps: HelpStep[];
  onComplete?: () => void;
}

export function SectionHelp({ title, description, steps, onComplete }: SectionHelpProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'info': return <Info className="h-5 w-5 text-blue-600" />;
      default: return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsOpen(false);
      onComplete?.();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg transition-all duration-200 hover:scale-110"
          title="¿Necesitas ayuda?"
        >
          <HelpCircle className="h-6 w-6" />
        </button>
      </div>
    );
  }

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-blue-600" />
                {title}
              </h2>
              <p className="text-gray-600 mt-1">{description}</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Paso {currentStep + 1} de {steps.length}</span>
              <span>{Math.round(progress)}% completo</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Current step */}
          <div className="mb-8">
            <div className="flex items-start gap-4 mb-4">
              {getIcon(currentStepData.icon)}
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {currentStepData.title}
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {currentStepData.description}
                </p>
                {currentStepData.action && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Acción recomendada:</strong> {currentStepData.action}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Anterior
            </button>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsOpen(false)}
                variant="outline"
              >
                Cerrar ayuda
              </Button>
              <Button
                onClick={handleNext}
                className="flex items-center gap-2"
              >
                {currentStep === steps.length - 1 ? 'Finalizar' : 'Siguiente'}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Step indicators */}
          <div className="flex justify-center mt-6 gap-2">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentStep 
                    ? 'bg-blue-600' 
                    : index < currentStep 
                      ? 'bg-blue-300' 
                      : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

// Ayudas específicas para cada sección
export const APARTMENTS_HELP: HelpStep[] = [
  {
    id: '1',
    title: '¿Qué son los Alojamientos?',
    description: 'Los alojamientos son las viviendas donde duermen los trabajadores. Pueden ser pisos, residencias, hostales o casas compartidas.',
    icon: 'info',
    action: 'Revisa la lista para ver todas las opciones disponibles'
  },
  {
    id: '2', 
    title: 'Estados de los Alojamientos',
    description: '🔵 Disponible: Hay camas libres\n🔴 Completo: No hay espacio\n🟡 Mantenimiento: Necesita reparaciones',
    icon: 'warning',
    action: 'Fíjate en los colores para saber el estado rápidamente'
  },
  {
    id: '3',
    title: 'Asignar Trabajadores',
    description: 'Puedes asignar trabajadores a habitaciones haciendo clic en "Ver habitaciones" y luego "Asignar trabajador".',
    icon: 'success',
    action: 'Prueba a asignar un trabajador a una habitación disponible'
  },
  {
    id: '4',
    title: 'Capacidad y Ocupación',
    description: 'El número muestra cuántas personas pueden dormir. Ejemplo: "5/8" significa 5 ocupadas de 8 totales.',
    icon: 'info',
    action: 'Busca alojamientos con espacio disponible'
  }
];

export const PREDICTOR_HELP: HelpStep[] = [
  {
    id: '1',
    title: '¿Qué es el Predictor Inteligente?',
    description: 'Es como un asistente que estudia el comportamiento pasado para avisarte de problemas antes de que pasen.',
    icon: 'info',
    action: 'Mira las predicciones activas para ver ejemplos reales'
  },
  {
    id: '2',
    title: 'Niveles de Confianza',
    description: '🔴 90-100%: Muy probable que pase\n🟡 75-89%: Bastante probable\n🟠 Menos del 75%: Posible, pero no seguro',
    icon: 'warning',
    action: 'Fíjate en el porcentaje para saber qué tan segura es la predicción'
  },
  {
    id: '3',
    title: 'Tipos de Predicciones',
    description: '👥 Ausencias: Cuándo alguien podría faltar\n⏰ Horas extra: Cuándo necesitarás más personal\n🏠 Mantenimiento: Cuándo algo podría averiarse\n💰 Adelantos: Cuándo alguien podría pedir dinero',
    icon: 'info',
    action: 'Lee las predicciones para entender qué acciones tomar'
  },
  {
    id: '4',
    title: 'Acciones Recomendadas',
    description: 'Cada predicción incluye sugerencias específicas de qué hacer. ¡Síguelas para prevenir problemas!',
    icon: 'success',
    action: 'Marca una predicción como "atendida" cuando hayas tomado acción'
  }
];