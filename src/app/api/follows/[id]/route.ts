import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications, follows, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
type Context={params:Promise<{id:string}>};
export async function POST(_request:Request,{params}:Context){const current=await getCurrentUser();if(!current)return NextResponse.json({error:"دخل للحساب ديالك باش تتابع."},{status:401});const{id}=await params;if(id===current.id)return NextResponse.json({error:"ما تقدرش تتابع الحساب ديالك."},{status:400});const[target]=await db.select({id:users.id,accountStatus:users.accountStatus,isBlocked:users.isBlocked}).from(users).where(eq(users.id,id)).limit(1);if(!target||target.accountStatus==="banned"||target.isBlocked)return NextResponse.json({error:"هاد الحساب ما متاحش."},{status:404});const inserted=await db.insert(follows).values({followerId:current.id,followingId:id}).onConflictDoNothing().returning({id:follows.id});if(inserted[0])await db.insert(accountNotifications).values({userId:id,actorId:current.id,type:"follow",title:"بدا كيتابعك",message:"دخل للملف الشخصي ديالو.",href:`/users/${current.id}`});return NextResponse.json({ok:true,following:true});}
export async function DELETE(_request:Request,{params}:Context){const current=await getCurrentUser();if(!current)return NextResponse.json({error:"دخل للحساب ديالك."},{status:401});const{id}=await params;await db.delete(follows).where(and(eq(follows.followerId,current.id),eq(follows.followingId,id)));return NextResponse.json({ok:true,following:false});}
