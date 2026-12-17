import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
const app=express();
app.use(cors());
app.use(express.json());

const User=mongoose.model('User',new mongoose.Schema({
 name:{type:String,required:true},email:{type:String,unique:true,required:true},
 password:{type:String,required:true},role:{type:String,enum:['Admin','Manager','Employee'],default:'Employee'}
},{timestamps:true}));

const Employee=mongoose.model('Employee',new mongoose.Schema({
 employeeId:{type:String,unique:true},name:String,email:String,phone:String,
 department:String,designation:String,joiningDate:Date,salary:Number,status:{type:String,default:'Active'}
},{timestamps:true}));

const Attendance=mongoose.model('Attendance',new mongoose.Schema({
 employee:{type:mongoose.Schema.Types.ObjectId,ref:'Employee'},date:{type:Date,default:Date.now},
 checkIn:Date,checkOut:Date,hours:Number,status:{type:String,default:'Present'}
}));

const Leave=mongoose.model('Leave',new mongoose.Schema({
 employee:{type:mongoose.Schema.Types.ObjectId,ref:'Employee'},type:{type:String,enum:['Casual','Sick','Earned']},
 from:Date,to:Date,reason:String,status:{type:String,enum:['Pending','Approved','Rejected'],default:'Pending'}
},{timestamps:true}));

const auth=(req,res,next)=>{try{const token=req.headers.authorization?.split(' ')[1];if(!token)return res.status(401).json({message:'Login required'});req.user=jwt.verify(token,process.env.JWT_SECRET);next()}catch(e){res.status(401).json({message:'Invalid token'})}};
const role=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:'Access denied'});

app.get('/api/health',(req,res)=>res.json({message:'HRMS API running'}));

app.post('/api/auth/register',async(req,res)=>{
 try{const {name,email,password,role='Employee'}=req.body;if(!name||!email||!password)return res.status(400).json({message:'All fields required'});
 if(await User.findOne({email}))return res.status(400).json({message:'Email already registered'});
 const hash=await bcrypt.hash(password,10);const user=await User.create({name,email,password:hash,role});
 res.status(201).json({message:'Registration successful',user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){res.status(500).json({message:e.message})}
});

app.post('/api/auth/login',async(req,res)=>{
 try{const u=await User.findOne({email:req.body.email});if(!u||!(await bcrypt.compare(req.body.password,u.password)))return res.status(401).json({message:'Invalid credentials'});
 const token=jwt.sign({id:u._id,name:u.name,email:u.email,role:u.role},process.env.JWT_SECRET,{expiresIn:'1d'});
 res.json({token,user:{id:u._id,name:u.name,email:u.email,role:u.role}});
 }catch(e){res.status(500).json({message:e.message})}
});

app.get('/api/employees',auth,async(req,res)=>res.json(await Employee.find().sort({createdAt:-1})));
app.post('/api/employees',auth,role('Admin'),async(req,res)=>{
 try{const e=await Employee.create({...req.body,employeeId:req.body.employeeId||`EMP${Date.now().toString().slice(-6)}`});res.status(201).json(e)}
 catch(e){res.status(400).json({message:e.message})}
});
app.put('/api/employees/:id',auth,role('Admin'),async(req,res)=>{try{res.json(await Employee.findByIdAndUpdate(req.params.id,req.body,{new:true}))}catch(e){res.status(400).json({message:e.message})}});
app.delete('/api/employees/:id',auth,role('Admin'),async(req,res)=>{await Employee.findByIdAndDelete(req.params.id);res.json({message:'Employee deleted'})});

app.post('/api/attendance/checkin',auth,async(req,res)=>{
 const e=await Employee.findOne({email:req.user.email}); if(!e)return res.status(404).json({message:'Employee profile not found'});
 const start=new Date(); const a=await Attendance.create({employee:e._id,checkIn:start});res.json(a);
});
app.post('/api/attendance/checkout',auth,async(req,res)=>{
 const e=await Employee.findOne({email:req.user.email});if(!e)return res.status(404).json({message:'Employee profile not found'});
 const a=await Attendance.findOne({employee:e._id,checkOut:null}).sort({date:-1});if(!a)return res.status(404).json({message:'No active check-in'});
 a.checkOut=new Date();a.hours=((a.checkOut-a.checkIn)/3600000).toFixed(2);await a.save();res.json(a);
});
app.get('/api/attendance',auth,async(req,res)=>res.json(await Attendance.find().populate('employee','name employeeId').sort({date:-1})));

app.post('/api/leaves',auth,async(req,res)=>{
 const e=await Employee.findOne({email:req.user.email});if(!e)return res.status(404).json({message:'Employee profile not found'});
 res.status(201).json(await Leave.create({...req.body,employee:e._id}));
});
app.get('/api/leaves',auth,async(req,res)=>res.json(await Leave.find().populate('employee','name employeeId').sort({createdAt:-1})));
app.put('/api/leaves/:id/status',auth,role('Admin','Manager'),async(req,res)=>res.json(await Leave.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true}).populate('employee','name employeeId')));

app.get('/api/dashboard',auth,async(req,res)=>{
 const [employees,attendance,pending,leaves]=await Promise.all([Employee.countDocuments(),Attendance.countDocuments(),Leave.countDocuments({status:'Pending'}),Leave.countDocuments()]);
 res.json({employees,attendance,pendingLeaves:pending,totalLeaves:leaves});
});

mongoose.connect(process.env.MONGO_URI).then(()=>app.listen(process.env.PORT||5000,()=>console.log('HRMS API on port 5000'))).catch(err=>console.error('MongoDB error:',err));
