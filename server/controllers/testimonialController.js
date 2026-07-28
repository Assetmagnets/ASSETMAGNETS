import prisma from '../config/prisma.js';

// Get all testimonials
export const getTestimonials = async (req, res) => {
  try {
    // 🛡️ SECURITY FIX: Check actual authenticated user role, not client query param
    // Previously used `req.query.isAdmin` which allowed any user to bypass the active filter
    const isAdminUser = req.user && req.user.role === 'ADMIN';
    
    // For public frontend, only return active ones. For admin, return all.
    const query = isAdminUser ? {} : { where: { isActive: true } };
    
    // Sort by creation date descending
    const testimonials = await prisma.testimonial.findMany({
      ...query,
      orderBy: [
        { createdAt: 'desc' },
      ],
    });

    res.json(testimonials);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ message: 'Error fetching testimonials' });
  }
};

// Get a single testimonial
export const getTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const testimonial = await prisma.testimonial.findUnique({
      where: { id },
    });

    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    res.json(testimonial);
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    res.status(500).json({ message: 'Error fetching testimonial' });
  }
};

// Create a testimonial
export const createTestimonial = async (req, res) => {
  try {
    const { name, company, text, rating, logoUrl, isActive } = req.body;

    const newTestimonial = await prisma.testimonial.create({
      data: {
        name,
        company,
        text,
        rating: rating ? parseFloat(rating) : 5,
        logoUrl: logoUrl || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    res.status(201).json(newTestimonial);
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({ message: 'Error creating testimonial' });
  }
};

// Update a testimonial
export const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, company, text, rating, logoUrl, isActive } = req.body;

    // Check if exists
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    const updatedTestimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        name,
        company,
        text,
        rating: rating ? parseFloat(rating) : existing.rating,
        logoUrl: logoUrl !== undefined ? logoUrl : existing.logoUrl,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    res.json(updatedTestimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    res.status(500).json({ message: 'Error updating testimonial' });
  }
};

// Delete a testimonial
export const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🗑️ Attempting to delete testimonial:', id);

    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      console.warn('❌ Testimonial not found for deletion:', id);
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    await prisma.testimonial.delete({
      where: { id },
    });

    console.log('✅ Testimonial deleted successfully:', id);
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting testimonial:', error);
    res.status(500).json({ message: 'Error deleting testimonial' });
  }
};
