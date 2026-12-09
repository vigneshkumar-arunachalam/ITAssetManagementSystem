const {TicketSubCategoryMaster} = require('../models');


// GET /ASSETAPI/api/ticket-subcategories?ticketCategoryId=1

exports.getSubCategoriesByCategory=async(req,res)=>{

    try{
        const {ticketCategoryId}=req.query;
        const whereClause={isActive:true};
        if(ticketCategoryId){
            whereClause.ticketCategoryId=ticketCategoryId;
        }

        const subCategories = await TicketSubCategoryMaster.findAll({
            where: whereClause,
            attributes: ['id', 'ticketCategoryId', 'subCategoryName', 'ITResourceIds'],
            order: [['id', 'ASC']],
        });

        res.json({ success: true,message: 'Sub-categories fetched successfully', data: subCategories });

    }catch(error){
        console.error('Error fetching ticket sub-categories:', error);
        res.status(500).json({success:false,message:'Internal server error',error: error.message});
    }
}; 