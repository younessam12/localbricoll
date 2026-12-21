import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
type Context={params:Promise<{id:string}>};
export async function GET(_request:Request,{params}:Context){const user=await getCurrentUser();if(!user)return new NextResponse("Unauthorized",{status:401});const{id}=await params;const[row]=await db.select().from(messages).where(eq(messages.id,id)).limit(1);if(!row||!row.imageUrl||(row.senderId!==user.id&&row.receiverId!==user.id))return new NextResponse("Not found",{status:404});const blob=await get(row.imageUrl,{access:"private"});if(!blob)return new NextResponse("Not found",{status:404});return new Response(blob.stream,{headers:{"Content-Type":blob.blob.contentType||"application/octet-stream","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}
