import { and,eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blocks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
type Context={params:Promise<{userId:string}>};
export async function POST(_request:Request,{params}:Context){const current=await getCurrentUser();if(!current)return NextResponse.json({error:"auth"},{status:401});const{userId}=await params;if(userId===current.id)return NextResponse.json({error:"ما تقدرش تحظر الحساب ديالك."},{status:400});await db.insert(blocks).values({blockerId:current.id,blockedId:userId}).onConflictDoNothing();return NextResponse.json({ok:true});}
export async function DELETE(_request:Request,{params}:Context){const current=await getCurrentUser();if(!current)return NextResponse.json({error:"auth"},{status:401});const{userId}=await params;await db.delete(blocks).where(and(eq(blocks.blockerId,current.id),eq(blocks.blockedId,userId)));return NextResponse.json({ok:true});}
