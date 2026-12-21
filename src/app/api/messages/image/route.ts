import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
export const runtime="nodejs";
export async function POST(request:Request){const user=await getCurrentUser();if(!user)return NextResponse.json({error:"auth"},{status:401});const form=await request.formData();const file=form.get("image");if(!(file instanceof File)||file.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type))return NextResponse.json({error:"اختار صورة JPG ولا PNG ولا WebP ما تفوتش 5 ميغا."},{status:400});if(!process.env.BLOB_READ_WRITE_TOKEN&&!process.env.BLOB_STORE_ID)return NextResponse.json({error:"تخزين الصور ما مفعّلش دابا."},{status:503});const blob=await put(`chat/${user.id}/${crypto.randomUUID()}`,file,{access:"private",contentType:file.type,addRandomSuffix:true,allowOverwrite:false});return NextResponse.json({url:blob.url});}
