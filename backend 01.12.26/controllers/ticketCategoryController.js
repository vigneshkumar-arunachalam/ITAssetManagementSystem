const {TicketCategoryMaster} = require('../models');

// Get all ticket categories    
exports.getAllCategories=async(req,res)=>{
    try{
        const categories=await TicketCategoryMaster.findAll(
            {
                where:{isActive:true},
                attributes:['id','categoryName','description'],
                order:[['id','ASC']]
            }
        );
        res.status(200).json({success:true,message:'Ticket categories fetched successfully',data:categories});
    }catch(error){
        console.error('Error fetching ticket categories:', error);
        res.status(500).json({success:false,message:'Internal server error'});
    }
}