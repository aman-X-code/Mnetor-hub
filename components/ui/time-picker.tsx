"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface TimePickerProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  required?: boolean
  className?: string
}

export function TimePicker({ 
  value, 
  onChange, 
  label, 
  placeholder = "Select time", 
  required = false,
  className 
}: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedHour, setSelectedHour] = useState("12")
  const [selectedMinute, setSelectedMinute] = useState("00")
  const [selectedPeriod, setSelectedPeriod] = useState("PM")

  // Initialize from value
  useEffect(() => {
    if (value) {
      const [hours, minutes] = value.split(':')
      const hour24 = parseInt(hours)
      const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24
      const period = hour24 >= 12 ? 'PM' : 'AM'
      
      setSelectedHour(hour12.toString().padStart(2, '0'))
      setSelectedMinute(minutes)
      setSelectedPeriod(period)
    }
  }, [value])

  const formatDisplayTime = () => {
    if (!value) return placeholder
    const [hours, minutes] = value.split(':')
    const hour24 = parseInt(hours)
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24
    const period = hour24 >= 12 ? 'PM' : 'AM'
    return `${hour12}:${minutes} ${period}`
  }

  const handleTimeSelect = () => {
    const hour24 = selectedPeriod === 'AM' 
      ? (selectedHour === '12' ? 0 : parseInt(selectedHour))
      : (selectedHour === '12' ? 12 : parseInt(selectedHour) + 12)
    
    const timeString = `${hour24.toString().padStart(2, '0')}:${selectedMinute}`
    onChange(timeString)
    setIsOpen(false)
  }

  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'))
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'))

  return (
    <div className="grid gap-2">
      {label && <Label>{label} {required && "*"}</Label>}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal h-10",
              !value && "text-muted-foreground",
              className
            )}
          >
            <Clock className="mr-2 h-4 w-4" />
            {formatDisplayTime()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="end">
          <div className="space-y-3">
            <div className="text-center">
              <div className="text-lg font-medium">
                {selectedHour}:{selectedMinute} {selectedPeriod}
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {/* Hours */}
              <div>
                <div className="text-xs font-medium text-center mb-1">Hour</div>
                <div className="max-h-24 overflow-y-auto space-y-0.5">
                  {hours.map((hour) => (
                    <Button
                      key={hour}
                      variant={selectedHour === hour ? "default" : "ghost"}
                      size="sm"
                      className="w-full h-6 text-xs"
                      onClick={() => setSelectedHour(hour)}
                    >
                      {hour}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Minutes */}
              <div>
                <div className="text-xs font-medium text-center mb-1">Min</div>
                <div className="max-h-24 overflow-y-auto space-y-0.5">
                  {minutes.map((minute) => (
                    <Button
                      key={minute}
                      variant={selectedMinute === minute ? "default" : "ghost"}
                      size="sm"
                      className="w-full h-6 text-xs"
                      onClick={() => setSelectedMinute(minute)}
                    >
                      {minute}
                    </Button>
                  ))}
                </div>
              </div>

              {/* AM/PM */}
              <div>
                <div className="text-xs font-medium text-center mb-1">Period</div>
                <div className="space-y-0.5">
                  <Button
                    variant={selectedPeriod === "AM" ? "default" : "ghost"}
                    size="sm"
                    className="w-full h-6 text-xs"
                    onClick={() => setSelectedPeriod("AM")}
                  >
                    AM
                  </Button>
                  <Button
                    variant={selectedPeriod === "PM" ? "default" : "ghost"}
                    size="sm"
                    className="w-full h-6 text-xs"
                    onClick={() => setSelectedPeriod("PM")}
                  >
                    PM
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsOpen(false)} className="flex-1 h-7 text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleTimeSelect} className="flex-1 h-7 text-xs">
                Select
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}