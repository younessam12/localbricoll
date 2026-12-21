import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { chatPresence } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
export async function POST(request:Request){const user=await getCurrentUser();if(!user)return NextResponse.json({error:"auth"},{status:401});let typingToId:string|null=null;try{const body=await request.json();typingToId=body.typing?String(body.typingToId??"")||null:null;}catch{return NextResponse.json({error:"الطلب ما مفهومش."},{status:400});}const now=new Date();await db.insert(chatPresence).values({userId:user.id,typingToId,lastSeenAt:now}).onConflictDoUpdate({target:chatPresence.userId,set:{typingToId,lastSeenAt:now}});return NextResponse.json({ok:true});}
