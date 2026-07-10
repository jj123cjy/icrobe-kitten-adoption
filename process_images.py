from PIL import Image
import os

input_dir = 'data/images'
output_dir = 'data/images/processed'

os.makedirs(output_dir, exist_ok=True)

def remove_background_and_crop(image_path, output_path):
    img = Image.open(image_path).convert('RGBA')
    datas = img.getdata()
    
    new_data = []
    for item in datas:
        r, g, b, a = item
        
        brightness = (r + g + b) / 3
        
        if brightness > 240:
            new_data.append((r, g, b, 0))
        else:
            gray_diff = max(r, g, b) - min(r, g, b)
            if gray_diff < 15 and r < 200:
                new_data.append((r, g, b, 0))
            else:
                new_data.append(item)
    
    img.putdata(new_data)
    
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    
    img.save(output_path, 'PNG')
    print(f'处理完成: {os.path.basename(image_path)} -> {os.path.basename(output_path)}')

for filename in os.listdir(input_dir):
    if filename.endswith('.png') and not filename.startswith('processed_'):
        input_path = os.path.join(input_dir, filename)
        output_path = os.path.join(output_dir, f'processed_{filename}')
        remove_background_and_crop(input_path, output_path)

print('所有图片处理完成！')