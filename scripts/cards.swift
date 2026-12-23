// Called by scripts/cards.cjs from the project root.
// Reads the article title and image fields, then renders share cards at 1200 × 630.
import AppKit
let fm = FileManager.default
let root = URL(fileURLWithPath: fm.currentDirectoryPath)
let output = root.appendingPathComponent("src/assets/cards")
try fm.createDirectory(at:output,withIntermediateDirectories:true)
let ink = NSColor(srgbRed:0.49,green:0.14,blue:0.21,alpha:1)
let paper = NSColor(srgbRed:0.98,green:0.96,blue:0.91,alpha:1)
let bounds = CGRect(x:0,y:0,width:1200,height:630)
func style(_ name:String,_ size:CGFloat,_ color:NSColor) -> [NSAttributedString.Key:Any] {
    [.font:NSFont(name:name,size:size)!, .foregroundColor:color]
}
let source = root.appendingPathComponent("src/content/articles")
for file in try fm.contentsOfDirectory(at:source,includingPropertiesForKeys:nil) where file.pathExtension == "md" {
  try autoreleasepool {
    let lines = try String(contentsOf:file,encoding:.utf8).components(separatedBy:"\n")
    func field(_ name:String) -> String? {
      lines.first(where:{$0.hasPrefix(name+":")}).map{String($0.dropFirst(name.count+1)).trimmingCharacters(in:CharacterSet(charactersIn:" \"\r"))}
    }
    guard let title = field("title"),let path = field("image"),let image = NSImage(contentsOfFile:CommandLine.arguments[1]+"/"+URL(fileURLWithPath:path).lastPathComponent+".png") else {print("Skipped",file.lastPathComponent);return}
    let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:1200,pixelsHigh:630,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:bitmap)
    ink.setFill(); bounds.fill()
    let rect = CGRect(x:0,y:248,width:1200,height:382)
    let scale = max(rect.width/image.size.width,rect.height/image.size.height)
    NSGraphicsContext.saveGraphicsState()
    rect.clip()
    let w=image.size.width*scale,h=image.size.height*scale
    image.draw(in:CGRect(x:(1200-w)/2,y:248+(382-h)*0.82,width:w,height:h))
    NSGraphicsContext.restoreGraphicsState()
    let options:NSString.DrawingOptions = [.usesLineFragmentOrigin,.usesFontLeading]
    let box = CGSize(width:1096,height:500)
    for size in stride(from:CGFloat(62),through:36,by:-2) {
      let text = NSAttributedString(string:title,attributes:style("Georgia",size,paper))
      let height = ceil(text.boundingRect(with:box,options:options).height)
      if height <= 150 {
        text.draw(with:CGRect(x:52,y:81+(152-height)/2,width:1096,height:height+1),options:options)
        break
      }
    }
    paper.setFill(); CGRect(x:52,y:76,width:1096,height:1).fill()
    let brand = NSMutableAttributedString(string:"The Brooklyn ",attributes:style("Georgia",32,paper))
    brand.append(NSAttributedString(string:"Dispatch",attributes:style("Georgia-Italic",32,paper)))
    brand.draw(at:CGPoint(x:52,y:21))
    let kind = NSAttributedString(string:field("stars") == nil ? "ESSAY" : "FILM REVIEW",attributes:style("HelveticaNeue-Medium",20,paper))
    kind.draw(at:CGPoint(x:1148-kind.size().width,y:27))
    NSGraphicsContext.restoreGraphicsState()
    let name = file.deletingPathExtension().lastPathComponent+".jpg"
    try bitmap.representation(using:.jpeg,properties:[.compressionFactor:0.78])!.write(to:output.appendingPathComponent(name))
  }
}
