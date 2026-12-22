"use client"

import * as React from "react"
import { Star } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { RadioGroup } from "radix-ui"

import { cn } from "@/lib/utils"

// Came in through lane 1 (Dec 22). Existing tokens only: filled stars use
// primary, empty outlines and the hover preview use muted-foreground, errors
// use destructive. Gaps are 2xs (4). Small stars are 16px with 2xs padding and
// no gap, so each one keeps a 24px hit area.
const starRatingVariants = cva(
  "group/star-rating inline-flex w-fit items-center data-disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "gap-0 [--star-size:--spacing(4)] *:data-[slot=star-rating-item]:p-1",
        default: "gap-1 [--star-size:--spacing(6)]",
        lg: "gap-1 [--star-size:--spacing(8)]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

function StarIcon({ fill, preview }: { fill: number; preview?: boolean }) {
  // pointer-events-none: the icons swap on hover, which would swallow a quick click.
  return (
    <span
      className="pointer-events-none relative block size-(--star-size)"
      aria-hidden="true"
    >
      {fill < 1 && (
        <Star
          strokeWidth={1.5}
          className="size-full text-muted-foreground group-aria-invalid/star-rating:text-destructive"
        />
      )}
      {fill > 0 && (
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${fill * 100}%` }}
        >
          <Star
            strokeWidth={1.5}
            className={cn(
              "size-(--star-size) max-w-none fill-current",
              preview ? "text-muted-foreground" : "text-primary"
            )}
          />
        </span>
      )}
    </span>
  )
}

type StarRatingProps = Omit<
  React.ComponentProps<typeof RadioGroup.Root>,
  "value" | "defaultValue" | "onValueChange" | "orientation" | "children" | "asChild"
> &
  VariantProps<typeof starRatingVariants> & {
    /** The score. Fractions fill part of a star. */
    value?: number
    /** Starting score when you don't control `value`. 0 means not rated. */
    defaultValue?: number
    onValueChange?: (value: number) => void
    /** How many stars to show. */
    max?: number
    /** Shows a score without letting anyone change it. */
    readOnly?: boolean
  }

function StarRating({
  className,
  size = "default",
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  readOnly = false,
  disabled = false,
  onPointerLeave,
  name,
  required,
  loop = false,
  dir,
  ...props
}: StarRatingProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [preview, setPreview] = React.useState<number | null>(null)
  const value = valueProp ?? internalValue
  const isPreviewing = preview !== null && !disabled
  const shown = isPreviewing ? preview : value

  const stars = Array.from({ length: max }, (_, index) => ({
    score: index + 1,
    fill: Math.max(0, Math.min(1, shown - index)),
  }))

  const shared = {
    "data-slot": "star-rating",
    "data-size": size,
    className: cn(starRatingVariants({ size, className })),
  }

  if (readOnly) {
    return (
      <div
        role="group"
        dir={dir}
        data-disabled={disabled ? "" : undefined}
        onPointerLeave={onPointerLeave}
        {...shared}
        {...props}
      >
        <span className="sr-only">{`${value} out of ${max} stars`}</span>
        {stars.map(({ score, fill }) => (
          <span key={score} data-slot="star-rating-item">
            <StarIcon fill={fill} />
          </span>
        ))}
      </div>
    )
  }

  return (
    <RadioGroup.Root
      orientation="horizontal"
      dir={dir}
      loop={loop}
      name={name}
      required={required}
      disabled={disabled}
      value={value > 0 ? String(value) : ""}
      onValueChange={(next) => {
        setInternalValue(Number(next))
        onValueChange?.(Number(next))
      }}
      onPointerLeave={(event) => {
        setPreview(null)
        onPointerLeave?.(event)
      }}
      {...shared}
      {...props}
    >
      {stars.map(({ score, fill }) => (
        <RadioGroup.Item
          key={score}
          value={String(score)}
          data-slot="star-rating-item"
          aria-label={score === 1 ? "1 star" : `${score} stars`}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setPreview(score)
          }}
          // Drop the preview so the picked score shows while the mouse is still over it.
          onClick={() => setPreview(null)}
          className="shrink-0 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none"
        >
          <StarIcon fill={fill} preview={isPreviewing} />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

export { StarRating, starRatingVariants }
