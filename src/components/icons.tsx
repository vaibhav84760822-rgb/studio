
import { cn } from "@/lib/utils"

export function BiteSizedLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("w-8 h-8", className)}
      fill="currentColor"
    >
      <path d="M50,0C22.4,0,0,22.4,0,50s22.4,50,50,50s50-22.4,50-50S77.6,0,50,0z M50,90C27.9,90,10,72.1,10,50S27.9,10,50,10s40,17.9,40,40S72.1,90,50,90z" />
      <path d="M62.5,50c0-6.9-5.6-12.5-12.5-12.5S37.5,43.1,37.5,50c0,6.9,5.6,12.5,12.5,12.5S62.5,56.9,62.5,50z M50,57.5c-4.1,0-7.5-3.4-7.5-7.5s3.4-7.5,7.5-7.5s7.5,3.4,7.5,7.5S54.1,57.5,50,57.5z" />
    </svg>
  );
}
