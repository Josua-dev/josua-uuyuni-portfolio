/* Portfolio usage: your real stack (AWS from the original demo removed —
   it isn't used in any Josua-dev repository). Copy the Tailwind, Next.js and
   Motion SVGs from the original demo.tsx into the Logos object if wanted. */
import { Marquee } from "@/components/ui/marquee"

const stack = ["Tailwind CSS", "Motion", "Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Supabase", "Python"]

export function StackMarquee() {
  return (
    <Marquee pauseOnHover speed={40}>
      {stack.map((name) => (
        <div key={name} className="relative h-full w-fit mx-[4rem] flex items-center justify-start text-xl font-bold">
          {name}
        </div>
      ))}
    </Marquee>
  )
}
