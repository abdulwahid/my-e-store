"use client"

import * as React from "react"
import { Check, ChevronDown, X, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Option {
  value: string
  label: string
}

interface MultiSelectProps {
  options: Option[]
  selected: string[]
  onSelectionChange: (selected: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  className?: string
  maxDisplay?: number
}

export function MultiSelect({
  options,
  selected,
  onSelectionChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search...",
  className,
  maxDisplay = 2
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.value.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSelect = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter(item => item !== value)
      : [...selected, value]
    onSelectionChange(newSelected)
  }

  const handleRemove = (value: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onSelectionChange(selected.filter(item => item !== value))
  }

  const selectedOptions = options.filter(option => selected.includes(option.value))

  const displayText = () => {
    if (selected.length === 0) {
      return placeholder
    }
    
    if (selected.length <= maxDisplay) {
      return selectedOptions.map(option => option.label).join(", ")
    }
    
    return `${selectedOptions.slice(0, maxDisplay).map(option => option.label).join(", ")} +${selected.length - maxDisplay} more`
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between min-h-[2.5rem] h-auto px-3 py-2",
            className
          )}
        >
          <div className="flex flex-wrap gap-1 flex-1">
            {selected.length <= maxDisplay ? (
              selected.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                <>
                  {selectedOptions.slice(0, maxDisplay).map((option) => (
                    <Badge
                      key={option.value}
                      variant="secondary"
                      className="text-xs px-2 py-0 h-6"
                    >
                      {option.label}
                      <button
                        onClick={(e) => handleRemove(option.value, e)}
                        className="ml-1 hover:bg-muted rounded-sm"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {selected.length > maxDisplay && (
                    <Badge variant="secondary" className="text-xs px-2 py-0 h-6">
                      +{selected.length - maxDisplay} more
                    </Badge>
                  )}
                </>
              )
            ) : (
              <span className="text-sm">{displayText()}</span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full min-w-[var(--radix-dropdown-menu-trigger-width)] p-2">
        {/* Search Input */}
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8"
          />
        </div>

        {/* Clear All / Select All */}
        <div className="flex justify-between mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectionChange([])}
            disabled={selected.length === 0}
            className="h-6 px-2 text-xs"
          >
            Clear All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectionChange(filteredOptions.map(option => option.value))}
            disabled={filteredOptions.length === selected.length}
            className="h-6 px-2 text-xs"
          >
            Select All
          </Button>
        </div>

        {/* Options */}
        <div className="max-h-60 overflow-y-auto">
          {filteredOptions.length === 0 ? (
            <div className="py-2 text-center text-sm text-muted-foreground">
              No options found
            </div>
          ) : (
            filteredOptions.map((option) => (
              <DropdownMenuItem
                key={option.value}
                className="flex items-center space-x-2 cursor-pointer"
                onSelect={() => handleSelect(option.value)}
              >
                <div className="flex items-center space-x-2 flex-1">
                  <div className={cn(
                    "w-4 h-4 border rounded flex items-center justify-center",
                    selected.includes(option.value) 
                      ? "bg-primary border-primary text-primary-foreground" 
                      : "border-muted-foreground"
                  )}>
                    {selected.includes(option.value) && <Check className="h-3 w-3" />}
                  </div>
                  <span className="text-sm">{option.label}</span>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        {/* Selection Summary */}
        {selected.length > 0 && (
          <div className="border-t pt-2 mt-2">
            <div className="text-xs text-muted-foreground text-center">
              {selected.length} of {options.length} selected
            </div>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
