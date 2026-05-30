import re
import os

def split_html_file(source_file, output_dir):
    # 确保输出目录存在
    os.makedirs(output_dir, exist_ok=True)
    
    # 读取源文件内容
    with open(source_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 匹配模式：注释 + <!DOCTYPE html>
    # 模式为：<!-- 内容 --> 后面跟着换行和 <!DOCTYPE html>
    pattern = r'<!--\s*(.+?)\s*-->\s*<!DOCTYPE html>'
    
    # 找到所有分割点
    matches = list(re.finditer(pattern, content))
    
    if not matches:
        print("未找到任何HTML文档分隔符")
        return
    
    # 切分并保存每个HTML文档
    for i, match in enumerate(matches):
        # 获取文件名（从注释中提取）
        file_title = match.group(1).strip()
        
        # 清理文件名（移除非法字符）
        safe_title = re.sub(r'[\\/:*?"<>|]', '_', file_title)
        
        # 构建文件名
        filename = f"{safe_title}.html"
        output_path = os.path.join(output_dir, filename)
        
        # 确定当前HTML的结束位置
        if i < len(matches) - 1:
            end_pos = matches[i + 1].start()
        else:
            end_pos = len(content)
        
        # 提取HTML内容（包含DOCTYPE）
        html_content = '<!DOCTYPE html>' + content[match.end():end_pos]
        
        # 保存文件
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(html_content.strip())
        
        print(f"已创建: {output_path}")
    
    print(f"\n共切分 {len(matches)} 个HTML文件")

if __name__ == "__main__":
    # 源文件路径
    source_file = r"d:\develop\Workspace\AimForge\html\Desing.html"
    
    # 输出目录
    output_dir = r"d:\develop\Workspace\AimForge\html"
    
    if not os.path.exists(source_file):
        print(f"错误：源文件不存在: {source_file}")
    else:
        split_html_file(source_file, output_dir)