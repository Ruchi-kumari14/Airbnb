import uploadOnCloudinary from "../config/cloudinary.js";
import Listing from "../model/listing.model.js";
import User from "../model/user.model.js"



export const addListing=async(req,res)=>{
    try{
        let host=req.userId;
        let{title,description,rent,city,landMark,category}=req.body
        let image1=await uploadOnCloudinary(req.files.image1[0].path)
        let image2=await uploadOnCloudinary(req.files.image2[0].path)
        let image3=await uploadOnCloudinary(req.files.image3[0].path)

        let listing=await Listing.create({
            title,
            description,
            rent,
            city,
            landMark,
            category,
            image1,
            image2,
            image3,
            host
        })
        let user=await User.findByIdAndUpdate(host,{$push:{listing:listing._id}},
        {new:true})
        if(!user){
            return res.status(404).json({message:"user not found"})
        }
         return res.status(201).json(listing)
        

    }catch(error){
          return res.status(500).json({message:`AddListing error ${error}`})
    }
}
export const getListing=async(req,res)=>{
    try{
        let listing=await Listing.find().sort({createdAt:-1})
        return res.status(200).json(listing)
    }catch(error){
        return res.status(500).json({message:`getListing error ${error}`})
    }
}
export const findListing=async (req,res)=>{
    try{
        let{id}=req.params
        let listing =await Listing.findById(id)
        if(!listing){
            return res.status(404).json({message:"listing not found"})
        }
        return res.status(200).json(listing)
    }catch(error){
        return res.status(500).json(`findListing error ${error}`)

    }
}
export const updateListing = async (req, res) => {
    try {
        let { id } = req.params;
        let { title, description, rent, city, landMark, category } = req.body;

        // Only upload new images if provided
        let image1 = req.files?.image1 ? await uploadOnCloudinary(req.files.image1[0].path) : undefined;
        let image2 = req.files?.image2 ? await uploadOnCloudinary(req.files.image2[0].path) : undefined;
        let image3 = req.files?.image3 ? await uploadOnCloudinary(req.files.image3[0].path) : undefined;

        // Create update object and remove undefined fields
        let updateData = { title, description, rent, city, landMark, category };
        if (image1) updateData.image1 = image1;
        if (image2) updateData.image2 = image2;
        if (image3) updateData.image3 = image3;

        let listing = await Listing.findByIdAndUpdate(id, updateData, { new: true });

        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }

        return res.status(200).json(listing);

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}
export const deleteListing=async(req,res)=>{
    try{
        let{id}=req.params
        let listing=await Listing.findByIdAndDelete(id)
        let user=await User.findByIdAndUpdate(listing.host,{$pull:{listing:listing._id}},{new:true})
        if(!user){
            return res.status(404).json({message:"user is not found"})
        }
        return res.status(201).json({message:"Listing deleted"})
    }catch(error){
        return res.status(500).json({message:`DeleteListing Error ${error}`})

    }
}
export const ratingListing=async(req,res)=>{
    try{
        let{id}=req.params
        let{ratings}=req.body
        let listing=await Listing.findById(id)
        if(!listing){
            return res.status(404).json({message:"listing not found"})
        }
        listing.ratings=Number(ratings)
        await listing.save();
        return res.status(200).json({ratings:listing.ratings})
    }catch(error){
        return res.status(500).json({message:`Rating Error ${error}`})

    }
}
export const search = async (req, res) => {
  try {
    const { query } = req.query;

    let listing;
    if (!query || query.trim() === "") {
      // no search term → return all listings
      listing = await Listing.find().sort({ createdAt: -1 });
    } else {
      listing = await Listing.find({
        $or: [
          { landMark: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
          { title: { $regex: query, $options: "i" } },
        ],
      });
    }

    return res.status(200).json(listing);
  } catch (error) {
    console.error("Search error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
