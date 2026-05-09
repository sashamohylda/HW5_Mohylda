import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import prisma from '../../prisma/client.js';
import logger from '../logger.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const userSelect = { select: { id: true, username: true, name: true } };

const findOrFail = async (id, res) => {
  const item = await prisma.announcement.findUnique({ where: { id: Number(id) } });
  if (!item) { res.status(404).json({ error: 'Announcement not found' }); return null; }
  return item;
};

const uploadToCloudinary = async (filePath) => {
  const result = await cloudinary.uploader.upload(filePath, { folder: 'announcements' });
  await fs.unlink(filePath);
  return result.secure_url;
};

/**
 * @swagger
 * /announcements:
 *   get:
 *     summary: Get all announcements
 *     tags: [Announcements]
 *     responses:
 *       200:
 *         description: List of announcements
 */
export const getAnnouncements = async (_req, res, next) => {
  try {
    const items = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: userSelect },
    });
    return res.status(200).json(items);
  } catch (err) { next(err); }
};

/**
 * @swagger
 * /announcements/{id}:
 *   get:
 *     summary: Get announcement by ID
 *     tags: [Announcements]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Announcement
 *       404:
 *         description: Not found
 */
export const getAnnouncementById = async (req, res, next) => {
  try {
    const item = await prisma.announcement.findUnique({
      where: { id: Number(req.params.id) },
      include: { user: userSelect },
    });
    if (!item) return res.status(404).json({ error: 'Announcement not found' });
    return res.status(200).json(item);
  } catch (err) { next(err); }
};

/**
 * @swagger
 * /announcements:
 *   post:
 *     summary: Create announcement (with optional photo)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, price]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Created
 *       401:
 *         description: Unauthorized
 */
export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, description, price } = req.body;
    let imageUrl = null;

    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.path);
      logger.info({ imageUrl }, 'Photo uploaded to Cloudinary');
    }

    const item = await prisma.announcement.create({
      data: { title, description, price: Number(price), userId: req.user.id, imageUrl },
      include: { user: userSelect },
    });

    logger.info({ announcementId: item.id, userId: req.user.id }, 'Announcement created');
    return res.status(201).json(item);
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    next(err);
  }
};

/**
 * @swagger
 * /announcements/{id}:
 *   patch:
 *     summary: Update announcement (owner only, optional photo)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Not found
 */
export const updateAnnouncement = async (req, res, next) => {
  try {
    const existing = await findOrFail(req.params.id, res);
    if (!existing) return;
    if (existing.userId !== req.user.id) return res.status(403).json({ error: 'Access denied' });

    const data = {};
    if (req.body.title !== undefined) data.title = req.body.title;
    if (req.body.description !== undefined) data.description = req.body.description;
    if (req.body.price !== undefined) data.price = Number(req.body.price);

    if (req.file) {
      data.imageUrl = await uploadToCloudinary(req.file.path);
      logger.info({ imageUrl: data.imageUrl }, 'Photo uploaded to Cloudinary');
    }

    const updated = await prisma.announcement.update({
      where: { id: existing.id },
      data,
      include: { user: userSelect },
    });
    return res.status(200).json(updated);
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    next(err);
  }
};

/**
 * @swagger
 * /announcements/{id}:
 *   delete:
 *     summary: Delete announcement (owner only)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 */
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const existing = await findOrFail(req.params.id, res);
    if (!existing) return;
    if (existing.userId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    await prisma.announcement.delete({ where: { id: existing.id } });
    return res.status(200).json({ message: 'Announcement deleted successfully' });
  } catch (err) { next(err); }
};
