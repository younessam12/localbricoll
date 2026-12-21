"use client";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
export function ReturnButton({fallback="/",label="رجوع"}:{fallback?:string;label?:string}){const router=useRouter();return <button type="button" onClick={()=>{if(window.history.length>1)router.back();else router.push(fallback);}} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-bold text-zinc-700 hover:bg-stone-50" aria-label={label}><ArrowRight className="h-4 w-4"/>{label}</button>;}
